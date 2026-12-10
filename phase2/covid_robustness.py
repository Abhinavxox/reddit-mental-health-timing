"""Checks on the COVID result, plus weekday/weekend.

1. Baseline year: compare 2020 with 2019 (main) and with 2018.
2. Leave one control community out at a time.
3. Weekly chart: negative-emotion words, 2020 minus 2019, mental-health vs control, lockdown marked.
4. Weekend vs weekday and Monday vs other days, before lockdown.
Each community compared with itself; bootstrap over authors (1000).

python phase2/covid_robustness.py     writes phase2/results/covid_robustness.md and phase2/figures/covid_weekly.png
"""
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "phase2"))
import pilot_timing as pt  # noqa: E402

OUT = ROOT / "phase2" / "results"
FIG = ROOT / "phase2" / "figures"
MEAS = {"liwc_negative_emotion": "negative emotion", "stress": "stress (model)", "isolation": "isolation words"}


def did_vs(base):
    def f(g, y):
        cells = {}
        for yr in [base, 2020]:
            for aft in [False, True]:
                c = g[(g.year == yr) & (g.after == aft)]
                if len(c) < 100:
                    return None
                cells[(yr, aft)] = pt.cell(c, y)
        est = (cells[(2020, True)][0] - cells[(2020, False)][0]) - (cells[(base, True)][0] - cells[(base, False)][0])
        bs = (cells[(2020, True)][1] - cells[(2020, False)][1]) - (cells[(base, True)][1] - cells[(base, False)][1])
        return est, bs
    return f


def gap(df, fn, y):
    out = pt.per_sub(df[["subreddit", "author", "group", "year", "after", "day", "date", y]], fn) if False else None
    res = {}
    for grp in ["mental health", "control"]:
        ests, bss = [], []
        for _, g in df[df.group == grp].groupby("subreddit"):
            r = fn(g, y)
            if r is not None:
                ests.append(r[0]); bss.append(r[1])
        res[grp] = (np.mean(ests), np.mean(bss, axis=0)) if ests else None
    if not res["mental health"] or not res["control"]:
        return None
    e = res["mental health"][0] - res["control"][0]
    lo, hi = np.percentile(res["mental health"][1] - res["control"][1], [2.5, 97.5])
    return e, lo, hi


def main():
    pt.OUTCOMES = {k: v for k, v in pt.OUTCOMES.items()}
    df = pt.load()
    rows = []
    for y, name in MEAS.items():
        for base in [2019, 2018]:
            r = gap(df, did_vs(base), y)
            if r: rows.append({"check": f"baseline {base}", "measure": name, "MH_minus_control": r[0], "ci_low": r[1], "ci_high": r[2], "real": r[1] > 0 or r[2] < 0})
        for c in pt.CONTROL:
            r = gap(df[df.subreddit != c], did_vs(2019), y)
            if r: rows.append({"check": f"without {c}", "measure": name, "MH_minus_control": r[0], "ci_low": r[1], "ci_high": r[2], "real": r[1] > 0 or r[2] < 0})
    rob = pd.DataFrame(rows).round(4)

    # weekday patterns (before lockdown)
    pre = df[~((df.year == 2020) & df.after)].copy()
    pre["wd"] = pre.date.dt.dayofweek
    wrows = []
    for label, mask_fn in [("weekend minus weekday", lambda g: g.wd >= 5), ("Monday minus other days", lambda g: g.wd == 0)]:
        for y, name in [("stress", "stress (model)"), ("liwc_negative_emotion", "negative emotion"), ("liwc_sadness", "sadness")]:
            for grp in ["mental health", "control"]:
                ests, bss = [], []
                for _, g in pre[pre.group == grp].groupby("subreddit"):
                    m = mask_fn(g)
                    if m.sum() < 100 or (~m).sum() < 100:
                        continue
                    a, b = pt.cell(g[m], y), pt.cell(g[~m], y)
                    ests.append(a[0] - b[0]); bss.append(a[1] - b[1])
                bs = np.mean(bss, axis=0)
                lo, hi = np.percentile(bs, [2.5, 97.5])
                wrows.append({"comparison": label, "measure": name, "group": grp, "difference": np.mean(ests), "ci_low": lo, "ci_high": hi, "real": lo > 0 or hi < 0})
    wk = pd.DataFrame(wrows).round(4)

    # weekly chart
    d = df[df.year.isin([2019, 2020])].copy()
    d["week"] = ((d.date.dt.dayofyear - 1) // 7).clip(upper=15)
    s = d.groupby(["group", "subreddit", "year", "week"]).liwc_negative_emotion.mean().unstack("year").dropna()
    s = (s[2020] - s[2019]).groupby(["group", "week"]).mean().unstack("group")
    FIG.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(7.5, 3.6))
    ax.plot(s.index + 1, s["mental health"], marker="o", color="#0F766E", label="mental-health communities")
    ax.plot(s.index + 1, s["control"], marker="o", color="#9CA3AF", label="control communities")
    ax.axvline(11, color="#C2410C", lw=1.2, ls="--"); ax.text(11.2, ax.get_ylim()[1] * 0.9, "lockdown (Mar 13)", color="#C2410C", fontsize=9)
    ax.axhline(0, color="#D1D5DB", lw=0.8)
    ax.set_xlabel("week of the year (Jan 1 to Apr 20)"); ax.set_ylabel("negative emotion, 2020 minus 2019")
    ax.spines[["top", "right"]].set_visible(False); ax.legend(frameon=False, fontsize=9)
    fig.tight_layout(); fig.savefig(FIG / "covid_weekly.png", dpi=180); plt.close(fig)

    (OUT / "covid_robustness.md").write_text(f"""# COVID result: robustness checks, and weekdays

## Mental-health minus control change after lockdown (difference-in-differences)
{rob.to_markdown(index=False)}

## Weekday patterns (before lockdown)
{wk.to_markdown(index=False)}

Figure: `phase2/figures/covid_weekly.png`
""")
    print((OUT / "covid_robustness.md").read_text())


if __name__ == "__main__":
    main()
