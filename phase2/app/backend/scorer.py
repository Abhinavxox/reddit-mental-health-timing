"""Scores text with the three exported models (same maths as the browser extension's model.js)."""
import json
import math
import re
from pathlib import Path

HERE = Path(__file__).parent
TOKEN = re.compile(r"[^\W_]{2,}|_{2,}|[^\W]{2,}", re.UNICODE)
CRISIS_PHRASES = ["kill myself", "end my life", "want to die", "suicide", "suicidal", "self harm", "cut myself", "no reason to live", "overdose", "better off dead"]


def _load(name):
    m = json.loads((HERE / name).read_text())
    m["index"] = {t: i for i, t in enumerate(m["terms"])}
    return m


COMMUNITY, STRESS, CRISIS = _load("model.json"), _load("stress.json"), _load("crisis.json")


def _tokens(text):
    return re.findall(r"\w{2,}", text.lower(), flags=re.UNICODE)


def _vector(text, m):
    toks = _tokens(text)
    grams = toks + [a + " " + b for a, b in zip(toks, toks[1:])]
    tf = {}
    for g in grams:
        if g in m["index"]:
            tf[g] = tf.get(g, 0) + 1
    x = {m["index"][g]: (1 + math.log(c)) * m["idf"][m["index"][g]] for g, c in tf.items()}
    n = math.sqrt(sum(v * v for v in x.values())) or 1.0
    return {j: v / n for j, v in x.items()}


def _binary(text, m):
    x = _vector(text, m)
    s = m["intercept"] + sum(v * m["coef"][j] for j, v in x.items())
    p = 1 / (1 + math.exp(-s))
    why = [m["terms"][j] for j, w in sorted(((j, v * m["coef"][j]) for j, v in x.items()), key=lambda t: -t[1]) if w > 0][:5]
    return p, why


def score(text):
    m = COMMUNITY
    x = _vector(text, m)
    logits = [m["intercept"][k] + sum(v * m["coef"][k][j] for j, v in x.items()) for k in range(len(m["labels"]))]
    mx = max(logits)
    ex = [math.exp(l - mx) for l in logits]
    z = sum(ex)
    probs = [e / z for e in ex]
    top = max(range(len(probs)), key=probs.__getitem__)
    why = [m["terms"][j] for j, w in sorted(((j, v * m["coef"][top][j]) for j, v in x.items()), key=lambda t: -t[1]) if w > 0][:5]
    sp, swhy = _binary(text, STRESS)
    cp, cwhy = _binary(text, CRISIS)
    phrases = [p for p in CRISIS_PHRASES if p in text.lower()]
    attention = bool(phrases) or cp >= CRISIS["threshold"]
    return {
        "community": m["labels"][top] if probs[top] >= 0.4 else None,
        "community_prob": round(probs[top], 3),
        "probs": {l: round(p, 3) for l, p in zip(m["labels"], probs)},
        "community_words": why,
        "stress": round(sp, 3),
        "stress_level": "high" if sp >= 0.7 else "medium" if sp >= 0.5 else "low",
        "crisis": round(cp, 3),
        "crisis_words": cwhy if attention else [],
        "crisis_phrases": phrases,
        "attention": attention,
        "known_words": len(x),
    }
