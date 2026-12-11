"""Gentle Flag web app: backend.

Run:  python phase2/app/backend/server.py      then open http://localhost:8000

- POST /api/analyze      {"text": "..."}                     scores one piece of text
- POST /api/analyze_url  {"url": "https://reddit.com/..."}   fetches a Reddit thread or subreddit, or a tweet, then scores every post/comment
Serves the built React app (phase2/app/frontend/dist) at /.

Reddit: Reddit blocks anonymous scripts, so the app uses Reddit's official API. Create a free "script" app at
https://www.reddit.com/prefs/apps and set REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET before starting the server.
Twitter/X: uses Twitter's public oEmbed service (one tweet per link, no replies, no login).
Usernames are never returned or stored. Nothing is saved to disk.
"""
import html
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")  # avoids a torch + scikit-learn hang on macOS in MentalRoBERTa mode
import re
import time
from collections import Counter
from pathlib import Path

import httpx
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from scorer import CRISIS_PHRASES, score

HERE = Path(__file__).parent
DIST = HERE.parent / "frontend" / "dist"
UA = "python:gentle-flag-research:0.3 (university research prototype)"
MAX_ITEMS = 300
app = FastAPI(title="Gentle Flag")
_token = {"value": None, "expires": 0}


class TextIn(BaseModel):
    text: str
    model: str = "light"


class UrlIn(BaseModel):
    url: str
    model: str = "light"


_roberta = None


def roberta():
    """MentalRoBERTa mode, created only when asked for, so the light app needs no torch."""
    global _roberta
    if _roberta is None:
        try:
            from roberta_mode import RobertaMode
        except ImportError:
            raise HTTPException(400, "MentalRoBERTa mode needs torch and transformers: pip install -r requirements-roberta.txt")
        _roberta = RobertaMode()
    return _roberta


def summarize(items, model="light"):
    items = [it for it in items if len(it["text"].split()) >= 3]
    if model == "roberta":
        rm = roberta()
        if not rm.loaded:
            raise HTTPException(400, "MentalRoBERTa is not loaded yet. Click Load model first.")
        texts = [it["text"] for it in items]
        res = rm.score_many(texts, [[p for p in CRISIS_PHRASES if p in t.lower()] for t in texts])
        scored = [dict(it, **r) for it, r in zip(items, res)]
    else:
        scored = [dict(it, **score(it["text"]), model="light") for it in items]
    stress = Counter(s["stress_level"] for s in scored)
    comm = Counter(s["community"] or "no clear match" for s in scored)
    return {
        "total": len(scored),
        "attention": sum(s["attention"] for s in scored),
        "stress": {k: stress.get(k, 0) for k in ["high", "medium", "low"]},
        "communities": dict(comm.most_common()),
        "model": model,
        "items": sorted(scored, key=lambda s: (not s["attention"], -s["crisis"], -s["stress"])),
    }


def clean(text):
    text = html.unescape(text or "")
    text = re.sub(r"https?://\S+|pic\.twitter\.com/\S+", "", text)
    text = re.sub(r"(?<!\w)@\w+", "@user", text)
    return re.sub(r"\s+", " ", text).strip()


def reddit_token():
    cid, secret = os.environ.get("REDDIT_CLIENT_ID"), os.environ.get("REDDIT_CLIENT_SECRET")
    if not cid or not secret:
        raise HTTPException(400, "Reddit blocks direct links without an API key. Instead: open the thread in your browser, add .json to the end of its address, copy the whole page, and paste it in the Paste text tab. Or use the Gentle Flag browser extension on the Reddit page itself.")
    if _token["value"] and time.time() < _token["expires"]:
        return _token["value"]
    r = httpx.post("https://www.reddit.com/api/v1/access_token", auth=(cid, secret), data={"grant_type": "client_credentials"}, headers={"User-Agent": UA}, timeout=15)
    if r.status_code != 200:
        raise HTTPException(502, f"Reddit refused the API key (status {r.status_code}). Check REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET.")
    j = r.json()
    _token.update(value=j["access_token"], expires=time.time() + j.get("expires_in", 3600) - 60)
    return _token["value"]


def walk_comments(children, out):
    for c in children:
        if c.get("kind") != "t1":
            continue
        d = c["data"]
        if d.get("body") and d["body"] not in ("[removed]", "[deleted]"):
            out.append({"kind": "comment", "text": clean(d["body"])})
        rep = d.get("replies")
        if isinstance(rep, dict):
            walk_comments(rep["data"]["children"], out)


def fetch_reddit(url):
    headers = {"Authorization": f"bearer {reddit_token()}", "User-Agent": UA}
    m = re.search(r"/comments/([a-z0-9]+)", url)
    items = []
    if m:
        r = httpx.get(f"https://oauth.reddit.com/comments/{m.group(1)}", params={"limit": 500, "depth": 8, "raw_json": 1}, headers=headers, timeout=20)
        r.raise_for_status()
        post, comments = r.json()
        d = post["data"]["children"][0]["data"]
        items.append({"kind": "post", "text": clean(d.get("title", "") + " " + d.get("selftext", ""))})
        walk_comments(comments["data"]["children"], items)
        source = f"r/{d.get('subreddit', '')} thread"
    else:
        s = re.search(r"/r/(\w+)", url)
        if not s:
            raise HTTPException(400, "That does not look like a Reddit thread or subreddit link.")
        r = httpx.get(f"https://oauth.reddit.com/r/{s.group(1)}/new", params={"limit": 50, "raw_json": 1}, headers=headers, timeout=20)
        r.raise_for_status()
        for c in r.json()["data"]["children"]:
            d = c["data"]
            items.append({"kind": "post", "text": clean(d.get("title", "") + " " + d.get("selftext", ""))})
        source = f"r/{s.group(1)}, newest 50 posts"
    return source, items[:MAX_ITEMS]


def fetch_tweet(url):
    r = httpx.get("https://publish.twitter.com/oembed", params={"url": url, "omit_script": "true"}, timeout=15, follow_redirects=True)
    if r.status_code != 200:
        raise HTTPException(400, "Could not read that tweet. It may be private, deleted, or not a single-tweet link.")
    p = re.search(r"<p[^>]*>(.*?)</p>", r.json().get("html", ""), re.S)
    text = clean(re.sub(r"<[^>]+>", " ", p.group(1) if p else ""))
    return "one tweet (Twitter/X shows replies only to logged-in users)", [{"kind": "tweet", "text": text}]


def parse_reddit_json(raw):
    """A Reddit page saved as JSON (open the thread in your browser with .json at the end, copy, paste)."""
    import json
    data = json.loads(raw)
    items = []
    if isinstance(data, list) and len(data) == 2:  # a thread: [post listing, comments listing]
        d = data[0]["data"]["children"][0]["data"]
        items.append({"kind": "post", "text": clean(d.get("title", "") + " " + d.get("selftext", ""))})
        walk_comments(data[1]["data"]["children"], items)
        return f"r/{d.get('subreddit', '')} thread (pasted JSON)", items[:MAX_ITEMS]
    if isinstance(data, dict) and data.get("kind") == "Listing":  # a subreddit listing
        for c in data["data"]["children"]:
            d = c["data"]
            items.append({"kind": "post", "text": clean(d.get("title", "") + " " + d.get("selftext", ""))})
        return "subreddit listing (pasted JSON)", items[:MAX_ITEMS]
    raise ValueError("not a Reddit page")


@app.post("/api/analyze")
def analyze(body: TextIn):
    raw = body.text.strip()
    if not raw:
        raise HTTPException(400, "Paste some text first.")
    if raw[:1] in "[{":
        try:
            source, items = parse_reddit_json(raw)
            if items:
                return {"source": source, **summarize(items, body.model)}
        except (ValueError, KeyError, IndexError, TypeError):
            raise HTTPException(400, "That looks like JSON but not a Reddit page. Open the Reddit thread, add .json to the end of the link, then copy the whole page.")
    parts = [p.strip() for p in re.split(r"\n\s*\n", raw) if p.strip()]
    if len(parts) > 1:
        return {"source": f"{len(parts)} pasted posts (split at blank lines)", **summarize([{"kind": "post", "text": clean(p)} for p in parts[:MAX_ITEMS]], body.model)}
    return {"source": "pasted text", **summarize([{"kind": "text", "text": clean(raw)}], body.model)}


@app.post("/api/analyze_url")
def analyze_url(body: UrlIn):
    u = body.url.strip()
    if re.search(r"(reddit\.com|redd\.it)/", u):
        source, items = fetch_reddit(u)
    elif re.search(r"(twitter\.com|x\.com)/\w+/status/\d+", u):
        source, items = fetch_tweet(u)
    else:
        raise HTTPException(400, "Paste a Reddit thread or subreddit link, or a single tweet link.")
    if not items:
        raise HTTPException(404, "Found no text at that link.")
    return {"source": source, **summarize(items, body.model)}


class BatchIn(BaseModel):
    texts: list[str]
    model: str = "light"


@app.post("/api/score_batch")
def score_batch(body: BatchIn):
    """Scores texts in the given order (used by the browser extension). Too-short texts get null."""
    texts = [clean(t) for t in body.texts[:MAX_ITEMS]]
    ok = [i for i, t in enumerate(texts) if len(t.split()) >= 3]
    out = [None] * len(texts)
    if body.model == "roberta":
        rm = roberta()
        if not rm.loaded:
            raise HTTPException(400, "MentalRoBERTa is not loaded. Open the website and click Load MentalRoBERTa.")
        res = rm.score_many([texts[i] for i in ok], [[p for p in CRISIS_PHRASES if p in texts[i].lower()] for i in ok])
    else:
        res = [dict(score(texts[i]), model="light") for i in ok]
    for i, r in zip(ok, res):
        out[i] = r
    return {"model": body.model, "results": out}


@app.get("/api/models")
def models():
    try:
        rm = roberta().status()
    except HTTPException as e:
        rm = {"loaded": False, "heads_ready": False, "error": e.detail}
    return {"light": {"loaded": True}, "roberta": rm}


@app.post("/api/models/roberta/load")
def load_roberta():
    try:
        return roberta().load()
    except FileNotFoundError as e:
        raise HTTPException(400, str(e))
    except OSError as e:
        raise HTTPException(400, f"Could not load MentalRoBERTa from this laptop: {e}. Log in with huggingface-cli and accept the model terms once.")


@app.post("/api/models/roberta/unload")
def unload_roberta():
    return roberta().unload()


@app.get("/api/health")
def health():
    return {"ok": True, "reddit_key": bool(os.environ.get("REDDIT_CLIENT_ID"))}


if DIST.exists():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="app")

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=int(os.environ.get("PORT", 8000)))
