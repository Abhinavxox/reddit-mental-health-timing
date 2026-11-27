"""H1: do posts written at an hour that is unusual for that person show more distress than the same person's other posts?

Data: Hugging Face solomonk/reddit_mental_health_posts (r/adhd, aspergers, depression, ocd, ptsd; author and exact UTC time).
Reddit times are UTC and we do not know anyone's time zone, so we do not use clock "night". Instead, for each author we
find their usual posting hour (circular mean of their OTHER posts, leave-one-out) and call a post "unusual" when it is
6 or more hours away from it. Each author is compared only with themselves.

Distress measures (per post): VADER negative sentiment, and share of words from a small hopelessness/crisis list.
Uncertainty: bootstrap over authors, 1000 resamples.

python phase2/h1_night.py      writes phase2/results/h1_results.md
"""
import re
from pathlib import Path

import numpy as np
import pandas as pd
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "phase2" / "data" / "raw" / "hf_mental_health"
OUT = ROOT / "phase2" / "results"
MIN_POSTS = 5
B = 1000
HOPELESS = re.compile(r"\b(hopeless|worthless|alone|lonely|empty|tired of|give up|giving up|can'?t go on|no point|end it|kill myself|suicid\w*|want to die|hate myself|numb|exhausted|crying|cried)\b", re.I)
rng = np.random.default_rng(0)


def load():
    df = pd.concat([pd.read_csv(f, usecols=["author", "created_utc", "subreddit", "title", "body"]) for f in sorted(RAW.glob("*.csv"))])
    df = df[df.author.notna() & ~df.author.isin(["[deleted]", "AutoModerator"])]
    t = pd.to_numeric(df.created_utc, errors="coerce")
    df["time"] = pd.to_datetime(t, unit="s", errors="coerce") if t.notna().mean() > 0.5 else pd.to_datetime(df.created_utc, errors="coerce", utc=True)
    df = df.dropna(subset=["time"])
    df["text"] = (df.title.fillna("") + " " + df.body.fillna("").replace({"[removed]": "", "[deleted]": ""})).str.strip()
    df["n_words"] = df.text.str.split().str.len()
    df = df[df.n_words >= 5].drop_duplicates(["author", "text"])
    df = df[df.groupby("author").author.transform("size") >= MIN_POSTS].copy()
    df["hour"] = df.time.dt.hour + df.time.dt.minute / 60
    return df


def add_measures(df):
    vader = SentimentIntensityAnalyzer()
    s = df.text.str.slice(0, 2000).map(vader.polarity_scores)
    df["vader_neg"] = s.map(lambda x: x["neg"])
    df["vader_compound"] = s.map(lambda x: x["compound"])
    import sys; sys.path.insert(0, str(ROOT / "phase2"))
    from distress import stress_prob
    df["stress"] = stress_prob(df.text)
    df["hopeless_per100"] = 100 * df.text.map(lambda x: len(HOPELESS.findall(x))) / df.n_words
    return df


def unusual(df):
    ang = 2 * np.pi * df.hour / 24
    df["c"], df["s"] = np.cos(ang), np.sin(ang)
    g = df.groupby("author")
    sc, ss, n = g.c.transform("sum"), g.s.transform("sum"), g.c.transform("size")
    mc, ms = (sc - df.c) / (n - 1), (ss - df.s) / (n - 1)  # leave this post out
    usual = (np.arctan2(ms, mc) % (2 * np.pi)) * 24 / (2 * np.pi)
    d = np.abs(df.hour - usual)
    df["dist_h"] = np.minimum(d, 24 - d)
    df["unusual"] = df.dist_h >= 6
    return df


def within_author(df, y):
    a = df.groupby(["author", "unusual"])[y].mean().unstack()
    a = a.dropna()
    diff = (a[True] - a[False]).values
    bs = np.array([diff[rng.integers(0, len(diff), len(diff))].mean() for _ in range(B)])
    return len(diff), diff.mean(), np.percentile(bs, 2.5), np.percentile(bs, 97.5), a[False].mean()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    df = unusual(add_measures(load()))
    rows = []
    for y, name in [("stress", "stress probability (Dreaddit model)"), ("vader_neg", "VADER negative"), ("vader_compound", "VADER compound (lower = more negative)"), ("hopeless_per100", "hopeless/crisis words per 100")]:
        for sub in ["all"] + sorted(df.subreddit.unique()):
            d = df if sub == "all" else df[df.subreddit == sub]
            n, est, lo, hi, base = within_author(d, y)
            rows.append({"measure": name, "subreddit": sub, "authors": n, "usual_hour_mean": base, "unusual_minus_usual": est, "ci_low": lo, "ci_high": hi, "real": lo > 0 or hi < 0})
    res = pd.DataFrame(rows)
    res.round(4).to_csv(OUT / "h1_night.csv", index=False)
    by_hour = df.groupby(df.time.dt.hour)[["stress", "vader_neg", "hopeless_per100"]].mean().round(4)
    by_hour["posts"] = df.groupby(df.time.dt.hour).size()
    (OUT / "h1_results.md").write_text(f"""# H1 results: unusual-hour posts vs the same person's usual-hour posts

Data: {len(df):,} posts by {df.author.nunique():,} authors with at least {MIN_POSTS} posts (r/adhd, aspergers, depression, ocd, ptsd; mostly 2021).
Unusual = 6 or more hours from the author's usual posting hour (leave-one-out circular mean). {df.unusual.mean():.1%} of posts are unusual.
Each author is compared with themselves; 95% bootstrap over authors.

{res.round(4).to_markdown(index=False)}

## Descriptive: by UTC hour (time zones unknown, so read with care)
{by_hour.to_markdown()}
""")
    print((OUT / "h1_results.md").read_text()[:4000])


if __name__ == "__main__":
    main()
