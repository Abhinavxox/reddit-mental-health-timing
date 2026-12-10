"""H1 again, with an estimate of each person's LOCAL time (Jacky's UTC point).

Everyone sleeps. For each author with 10+ posts we find the 5-hour block of the day (UTC) in which they post least,
leaving out the post being judged, and assume it is 2 to 7 a.m. their local time. That gives a time-zone offset per person.
Then: real night = midnight to 5 a.m. local, day = 9 a.m. to 9 p.m. local. Each person is compared with themselves.

Second check: assume everyone is on US Eastern time (UTC-5 in winter), the most common Reddit time zone.
Bootstrap over people, 1000 resamples.

python phase2/h1_localtime.py      writes phase2/results/h1_localtime.md
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "phase2"))
import h1_night  # noqa: E402

OUT = ROOT / "phase2" / "results"
rng = np.random.default_rng(0)
MIN_POSTS = 10


def local_hours(df):
    out = np.empty(len(df))
    for _, g in df.groupby("author"):
        h = g.time.dt.hour.values
        hist = np.bincount(h, minlength=24).astype(float)
        for k, (i, hh) in enumerate(zip(g.index, h)):
            hs = hist.copy(); hs[hh] -= 1
            win = [hs[[(s + j) % 24 for j in range(5)]].sum() for s in range(24)]
            start = int(np.argmin(win))           # quietest 5 hours start (UTC)
            offset = (start - 2) % 24             # that block is 2-7 a.m. local
            out[df.index.get_loc(i)] = (hh - offset) % 24
    return out


def compare(df, col, label):
    d = df.assign(lh=df[col])
    d = d[(d.lh < 5) | ((d.lh >= 9) & (d.lh < 21))].assign(night=lambda x: x.lh < 5)
    rows = []
    for y, name in [("stress", "stress probability"), ("vader_neg", "VADER negative"), ("hopeless_per100", "hopeless/crisis words per 100")]:
        a = d.groupby(["author", "night"])[y].mean().unstack().dropna()
        diff = (a[True] - a[False]).values
        bs = np.array([diff[rng.integers(0, len(diff), len(diff))].mean() for _ in range(1000)])
        lo, hi = np.percentile(bs, [2.5, 97.5])
        rows.append({"local time from": label, "measure": name, "people": len(diff), "day_mean": a[False].mean(), "night_minus_day": diff.mean(), "ci_low": lo, "ci_high": hi, "real": lo > 0 or hi < 0})
    return rows


def main():
    df = h1_night.add_measures(h1_night.load())
    df = df[df.groupby("author").author.transform("size") >= MIN_POSTS].reset_index(drop=True)
    df["local_est"] = local_hours(df)
    df["local_est_eastern"] = (df.time.dt.hour - 5) % 24
    rows = compare(df, "local_est", "estimated per person (sleep gap)") + compare(df, "local_est_eastern", "assume US Eastern")
    res = pd.DataFrame(rows).round(4)
    res.to_csv(OUT / "h1_localtime.csv", index=False)
    prof = df.groupby(df.local_est.astype(int))[["stress", "vader_neg"]].mean().round(4)
    prof["posts"] = df.groupby(df.local_est.astype(int)).size()
    (OUT / "h1_localtime.md").write_text(f"""# Late nights in LOCAL time

{len(df):,} posts by {df.author.nunique():,} people with {MIN_POSTS}+ posts. Night = midnight to 5 a.m. local, day = 9 a.m. to 9 p.m. local; each person compared with themselves; 95% bootstrap over people.

{res.to_markdown(index=False)}

## Stress and negativity by estimated local hour
{prof.to_markdown()}
""")
    print((OUT / "h1_localtime.md").read_text()[:3000])


if __name__ == "__main__":
    main()
