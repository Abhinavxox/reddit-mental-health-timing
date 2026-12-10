"""Small figures for the Phase II summary PDF. python phase2/make_report_figs.py"""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "phase2" / "figures" / "report"
OUT.mkdir(parents=True, exist_ok=True)
INK, MUTED, ACC, WARN, LIGHT = "#1A1D21", "#6A7280", "#0F766E", "#C2410C", "#D1D5DB"
plt.rcParams.update({"font.size": 9, "axes.spines.top": False, "axes.spines.right": False, "axes.edgecolor": LIGHT, "axes.labelcolor": INK, "xtick.color": MUTED, "ytick.color": INK})

# 1. Phase I: models with and without time (later-period test, macro F1)
s = pd.read_csv(ROOT / "phase1/results/kaggle/final/summary.csv")
ms = [("tfidf", "A  TF-IDF"), ("roberta", "B  MentalRoBERTa"), ("bilstm", "C  BiLSTM (paper)")]
fig, ax = plt.subplots(figsize=(4.2, 2.6))
for i, (m, name) in enumerate(ms):
    for j, (f, col) in enumerate([("text", INK), ("text_time", WARN)]):
        v = s[(s.model == m) & (s.features == f) & (s.split == "temporal_late")].macro_f1_mean.iloc[0]
        ax.barh(i + (j - 0.5) * 0.38, v, 0.36, color=col)
        ax.text(v + 0.005, i + (j - 0.5) * 0.38, f"{v:.3f}", va="center", fontsize=8, color=MUTED)
ax.set_yticks(range(3)); ax.set_yticklabels([n for _, n in ms]); ax.invert_yaxis()
ax.set_xlim(0.5, 0.72); ax.set_xlabel("macro F1, later-period test", fontsize=8)
ax.legend(handles=[plt.Rectangle((0, 0), 1, 1, color=INK), plt.Rectangle((0, 0), 1, 1, color=WARN)], labels=["text only", "text + time"], frameon=False, fontsize=8, loc="upper center", bbox_to_anchor=(0.5, -0.28), ncol=2)
fig.tight_layout(); fig.savefig(OUT / "phase1_models.png", dpi=220); plt.close(fig)

# 2. Timing effects: forest plot, % change vs baseline
h1l = pd.read_csv(ROOT / "phase2/results/h1_localtime.csv")
h1 = pd.read_csv(ROOT / "phase2/results/h1_night.csv")
def row(df, **kw):
    r = df
    for k, v in kw.items(): r = r[r[k] == v]
    return r.iloc[0]
a = row(h1l, **{"local time from": "estimated per person (sleep gap)", "measure": "VADER negative"})
b = row(h1l, **{"local time from": "assume US Eastern", "measure": "VADER negative"})
c = row(h1, measure="VADER negative", subreddit="all")
items = [
    ("Late night, local time", a.night_minus_day / a.day_mean, a.ci_low / a.day_mean, a.ci_high / a.day_mean, True),
    ("Late night, UTC (unusual hour)", c.unusual_minus_usual / c.usual_hour_mean, c.ci_low / c.usual_hour_mean, c.ci_high / c.usual_hour_mean, False),
    ("Late night, all US Eastern", b.night_minus_day / b.day_mean, b.ci_low / b.day_mean, b.ci_high / b.day_mean, False),
]
fig, ax = plt.subplots(figsize=(4.2, 1.9))
for i, (lab, e, lo, hi, hl) in enumerate(items):
    col = WARN if hl else MUTED
    ax.plot([lo * 100, hi * 100], [i, i], color=col, lw=2); ax.plot(e * 100, i, "o", color=col, ms=6)
    ax.text(hi * 100 + 0.6, i, f"{e*100:+.1f}%", va="center", fontsize=8, color=col)
ax.axvline(0, color=LIGHT, lw=1); ax.set_yticks(range(len(items))); ax.set_yticklabels([x[0] for x in items]); ax.invert_yaxis()
ax.set_xlabel("night vs same person's day (%)"); ax.set_xlim(-9, 16)
fig.tight_layout(); fig.savefig(OUT / "night_forest.png", dpi=220); plt.close(fig)

# 3. Other timing ideas on the stress model (points x100), all ~0
p2 = pd.read_csv(ROOT / "phase2/results/pilot_h2_payday.csv"); p3 = pd.read_csv(ROOT / "phase2/results/pilot_h3_covid.csv")
st = "stress probability (Dreaddit model)"
rows = [("End of month", row(p2, outcome=st, group="mental health")), ("COVID lockdown (vs controls)", row(p3, outcome=st, group="MH minus control"))]
wk = (ROOT / "phase2/results/covid_robustness.md").read_text()
fig, ax = plt.subplots(figsize=(4.2, 1.6))
for i, (lab, r) in enumerate(rows):
    e = r.iloc[2]; lo, hi = r.ci_low, r.ci_high
    ax.plot([lo * 100, hi * 100], [i, i], color=MUTED, lw=2); ax.plot(e * 100, i, "o", color=MUTED, ms=6)
ax.axvline(0, color=LIGHT, lw=1); ax.set_yticks(range(len(rows))); ax.set_yticklabels([x[0] for x in rows]); ax.invert_yaxis()
ax.set_xlabel("change in stress (percentage points)"); ax.set_xlim(-1, 1)
fig.tight_layout(); fig.savefig(OUT / "other_timing.png", dpi=220); plt.close(fig)

# 4. Twitter transfer
t = pd.read_csv(ROOT / "phase2/results/twitter_results.csv")
labels = ["Reddit community\nmodel", "Reddit stress\nmodel", "Reddit crisis\nmodel", "Trained on\ntweets*"]
fig, ax = plt.subplots(figsize=(4.2, 2.0))
cols = [MUTED, MUTED, MUTED, ACC]
for i, (v, lo, hi) in enumerate(zip(t.test_auc, t.auc_ci_low, t.auc_ci_high)):
    ax.bar(i, v, 0.6, color=cols[i]); ax.text(i, v + 0.015, f"{v:.2f}", ha="center", fontsize=8, color=INK)
ax.axhline(0.5, color=WARN, lw=1, ls="--"); ax.annotate("guessing", xy=(1.0, 0.5), xycoords=("axes fraction", "data"), xytext=(3, 0), textcoords="offset points", color=WARN, fontsize=7, va="center")
ax.set_xticks(range(4)); ax.set_xticklabels(labels, fontsize=7.5); ax.set_ylim(0.3, 1); ax.set_ylabel("AUC on 4,000 tweets")
fig.tight_layout(); fig.savefig(OUT / "twitter.png", dpi=220); plt.close(fig)
print("ok")
