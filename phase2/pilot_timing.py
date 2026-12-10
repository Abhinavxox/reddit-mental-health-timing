"""Phase II pilot: does time relate to how people feel? (Low et al. 2020 Zenodo data, Jan-Apr 2018, 2019, 2020)

H3 COVID: difference-in-differences, computed inside each subreddit, then averaged over subreddits. (2020 after Mar 13 - 2020 before) - (2019 after - 2019 before),
          for mental-health subreddits and for control subreddits.
H2 payday: end of month (days 25-31) minus mid-month (days 8-20), Jan 2018 to Mar 12 2020 (before lockdown).

Uncertainty: bootstrap over authors (each author's posts stay together), 1000 resamples, 95% interval.
Uses whichever subreddit files are present in phase1/data/low2020; controls are optional.

python phase2/pilot_timing.py      writes phase2/results/pilot_results.md and pilot_*.csv
"""
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "phase1" / "data" / "low2020"
OUT = ROOT / "phase2" / "results"
MH = ["depression", "anxiety", "bipolarreddit", "bpd", "schizophrenia", "mentalhealth", "lonely"]
CONTROL = ["fitness", "jokes", "meditation", "parenting", "relationships"]
PERIODS = {"2018": "2018", "2019": "2019", "post": "2020"}  # 'pre' overlaps 2019, so it is used only when the 2019 file is missing
COLS = ["subreddit", "author", "date", "post", "n_words", "sent_neg", "isolation_total", "economic_stress_total",
        "suicidality_total", "liwc_home", "liwc_money", "liwc_sadness", "liwc_anxiety", "liwc_1st_pers", "liwc_negative_emotion"]
OUTCOMES = {"stress": "stress probability (Dreaddit model)", "sent_neg": "negative sentiment", "isolation": "isolation words /100", "economic_stress": "economic stress words /100",
            "suicidality": "suicidality words /100", "liwc_home": "LIWC home", "liwc_money": "LIWC money", "liwc_sadness": "LIWC sadness", "liwc_anxiety": "LIWC anxiety", "liwc_1st_pers": "LIWC I/me words (depression marker)", "liwc_negative_emotion": "LIWC negative emotion"}
B = 1000
rng = np.random.default_rng(0)


def load():
    frames = []
    for sub in MH + CONTROL:
        for p, year in PERIODS.items():
            f = RAW / f"{sub}_{p}_features_tfidf_256.csv"
            if p == "2019" and not f.exists():  # some subreddits have no 2019 file; their 'pre' file covers 2019
                f = RAW / f"{sub}_pre_features_tfidf_256.csv"
            if not f.exists():
                continue
            try:
                d = pd.read_csv(f, usecols=COLS)
            except Exception as e:  # a file still downloading
                print("skip", f.name, type(e).__name__)
                continue
            d["group"] = "mental health" if sub in MH else "control"
            d = d[pd.to_datetime(d.date, errors="coerce").dt.year == int(year)]  # keep each file to its own year
            frames.append(d)
    df = pd.concat(frames, ignore_index=True)
    df["date"] = pd.to_datetime(df.date, errors="coerce")
    df = df.dropna(subset=["date"])
    df = df[(df.date.dt.month <= 4) & (df.date.dt.year.isin([2018, 2019, 2020]))]
    df = df[df.author.notna() & (df.author != "[deleted]") & (df.n_words >= 5)]
    for c, new in [("isolation_total", "isolation"), ("economic_stress_total", "economic_stress"), ("suicidality_total", "suicidality")]:
        df[new] = 100 * df[c] / df.n_words
    import sys; sys.path.insert(0, str(ROOT / "phase2"))
    from distress import stress_prob
    df["stress"] = stress_prob(df.post)
    df = df.drop(columns="post")
    df["year"] = df.date.dt.year
    df["after"] = (df.date.dt.month > 3) | ((df.date.dt.month == 3) & (df.date.dt.day >= 13))
    df["day"] = df.date.dt.day
    return df


def author_sums(d, y):
    g = d.groupby("author")[y].agg(["sum", "count"])
    return g["sum"].values, g["count"].values


def boot_mean(s, n):
    idx = rng.integers(0, len(s), (B, len(s)))
    return s[idx].sum(1) / n[idx].sum(1)


def cell(d, y):
    s, n = author_sums(d, y)
    return s.sum() / n.sum(), boot_mean(s, n)


def ci(x):
    return np.percentile(x, 2.5), np.percentile(x, 97.5)


def per_sub(df, fn):
    """Compute an effect inside each subreddit (so group make-up cannot change the result), then average.
    fn(sub_df, y) returns (estimate, bootstrap array) or None if the subreddit lacks the needed cells."""
    out = {}
    for y in OUTCOMES:
        for grp in ["mental health", "control"]:
            ests, bss, used = [], [], []
            for sub, g in df[df.group == grp].groupby("subreddit"):
                r = fn(g, y)
                if r is not None:
                    ests.append(r[0]); bss.append(r[1]); used.append(sub)
            if used:
                out[(y, grp)] = (float(np.mean(ests)), np.mean(bss, axis=0), used)
    return out


def table(out, label):
    rows = []
    for y, name in OUTCOMES.items():
        for grp in ["mental health", "control"]:
            if (y, grp) in out:
                est, bs, used = out[(y, grp)]
                lo, hi = ci(bs)
                rows.append({"outcome": name, "group": grp, label: est, "ci_low": lo, "ci_high": hi, "real": lo > 0 or hi < 0, "subreddits": ", ".join(used)})
        if (y, "mental health") in out and (y, "control") in out:
            est = out[(y, "mental health")][0] - out[(y, "control")][0]
            lo, hi = ci(out[(y, "mental health")][1] - out[(y, "control")][1])
            rows.append({"outcome": name, "group": "MH minus control", label: est, "ci_low": lo, "ci_high": hi, "real": lo > 0 or hi < 0, "subreddits": ""})
    return pd.DataFrame(rows)


def did(g, y):
    cells = {}
    for yr in [2019, 2020]:
        for aft in [False, True]:
            c = g[(g.year == yr) & (g.after == aft)]
            if len(c) < 100:
                return None
            cells[(yr, aft)] = cell(c, y)
    est = (cells[(2020, True)][0] - cells[(2020, False)][0]) - (cells[(2019, True)][0] - cells[(2019, False)][0])
    bs = (cells[(2020, True)][1] - cells[(2020, False)][1]) - (cells[(2019, True)][1] - cells[(2019, False)][1])
    return est, bs


def end_mid(g, y):
    g = g[~((g.year == 2020) & g.after)]
    e, m = g[g.day >= 25], g[g.day.between(8, 20)]
    if len(e) < 100 or len(m) < 100:
        return None
    e, m = cell(e, y), cell(m, y)
    return e[0] - m[0], e[1] - m[1]


def volume(df):
    """Posts per day: (2020 after / before) vs (2019 after / before), as a log ratio, per subreddit, then averaged.
    Bootstrap over days."""
    rows = []
    res = {}
    for grp in ["mental health", "control"]:
        ests, bss, used = [], [], []
        for sub, g in df[df.group == grp].groupby("subreddit"):
            daily = g.groupby([g.year, g.after, g.date.dt.normalize()]).size()
            cells = {}
            ok = True
            for yr in [2019, 2020]:
                for aft in [False, True]:
                    try:
                        v = daily.loc[(yr, aft)].values.astype(float)
                    except KeyError:
                        ok = False; break
                    if len(v) < 10:
                        ok = False; break
                    cells[(yr, aft)] = (np.log(v.mean()), np.log(v[rng.integers(0, len(v), (B, len(v)))].mean(1)))
                if not ok:
                    break
            if not ok:
                continue
            est = (cells[(2020, True)][0] - cells[(2020, False)][0]) - (cells[(2019, True)][0] - cells[(2019, False)][0])
            bs = (cells[(2020, True)][1] - cells[(2020, False)][1]) - (cells[(2019, True)][1] - cells[(2019, False)][1])
            ests.append(est); bss.append(bs); used.append(sub)
        if used:
            res[grp] = (np.mean(ests), np.mean(bss, axis=0))
            lo, hi = ci(res[grp][1])
            rows.append({"group": grp, "change_in_log_posts_per_day": res[grp][0], "pct_change": 100 * (np.exp(res[grp][0]) - 1), "ci_low_pct": 100 * (np.exp(lo) - 1), "ci_high_pct": 100 * (np.exp(hi) - 1), "subreddits": ", ".join(used)})
    if len(res) == 2:
        d = res["mental health"][1] - res["control"][1]
        lo, hi = ci(d)
        e = res["mental health"][0] - res["control"][0]
        rows.append({"group": "MH minus control", "change_in_log_posts_per_day": e, "pct_change": 100 * (np.exp(e) - 1), "ci_low_pct": 100 * (np.exp(lo) - 1), "ci_high_pct": 100 * (np.exp(hi) - 1), "subreddits": ""})
    return pd.DataFrame(rows)


def h3(df):
    return table(per_sub(df, did), "did")


def h2(df):
    return table(per_sub(df, end_mid), "end_minus_mid")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    df = load()
    counts = df.groupby(["group", "subreddit", "year"]).size().unstack(fill_value=0)
    a, b, v = h3(df), h2(df), volume(df)
    v.round(3).to_csv(OUT / "pilot_h3_volume.csv", index=False)
    counts.to_csv(OUT / "pilot_counts.csv")
    a.round(5).to_csv(OUT / "pilot_h3_covid.csv", index=False)
    b.round(5).to_csv(OUT / "pilot_h2_payday.csv", index=False)
    fmt = lambda t: t.round(4).to_markdown(index=False)
    (OUT / "pilot_results.md").write_text(f"""# Phase II pilot results

Data: Low et al. 2020 (Zenodo), Jan to Apr of 2018, 2019, 2020. Posts by deleted users and posts under 5 words removed.
Intervals: 95% bootstrap over authors, {B} resamples. "real" = the interval does not include 0.

## Posts used
{counts.to_markdown()}

## H3 COVID: change after Mar 13, 2020, compared with the same dates in 2019 (difference-in-differences inside each subreddit, averaged; only subreddits with both years)
{fmt(a)}

## H3b COVID: posting volume (posts per day), after Mar 13 vs before, 2020 compared with 2019
{v.round(2).to_markdown(index=False)}

## H2 payday: end of month (days 25 to 31) minus mid-month (days 8 to 20), before lockdown, inside each subreddit, averaged
{fmt(b)}
""")
    print((OUT / "pilot_results.md").read_text())


if __name__ == "__main__":
    main()
