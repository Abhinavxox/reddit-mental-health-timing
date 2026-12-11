"""Figures for the Phase II technical report.

    python phase2/report/make_figs.py

Numbers come from phase2/results/system_eval.md, twitter_results.md and roberta_heads.md.
"""
import re
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

HERE = Path(__file__).parent
RES = HERE.parent / "results"
plt.rcParams.update({"font.size": 8, "font.family": "serif", "axes.spines.top": False, "axes.spines.right": False})
TEAL, ORANGE, GREY, NAVY = "#2A9D8F", "#E76F51", "#9AA5B1", "#1B2A41"


def flag_rules():
    rows = []
    for line in (RES / "system_eval.md").read_text().splitlines():
        m = re.match(r"\|\s*([^|]+?)\s*\|\s*([\d.]+)\s*\|\s*([\d.]+)\s*\|", line)
        if m and m.group(1) != "method":
            rows.append((m.group(1), float(m.group(2)), float(m.group(3))))
    rb = RES / "roberta_heads.md"
    if rb.exists():
        m = re.search(r"recall ([\d.]+), precision ([\d.]+)", rb.read_text())
        if m:
            rows.append(("MentalRoBERTa crisis head only", float(m.group(1)), float(m.group(2))))
    return rows


def fig_flags():
    rows = flag_rules()
    short = {"keyword list only (baseline)": "Keywords\n(baseline)", "stress model only (stress >= 0.7)": "Stress\nonly",
             "crisis model only": "Crisis\nmodel", "keywords + crisis model (shipped)": "Keywords +\ncrisis (ours)",
             "MentalRoBERTa crisis head only": "MentalRoBERTa\ncrisis head"}
    names = [short.get(r[0], r[0]) for r in rows]
    x = range(len(rows))
    fig, ax = plt.subplots(figsize=(3.4, 1.9))
    ax.bar([i - 0.18 for i in x], [r[1] for r in rows], 0.36, color=TEAL, label="Recall")
    ax.bar([i + 0.18 for i in x], [r[2] for r in rows], 0.36, color=NAVY, label="Precision")
    ax.set_xticks(list(x), names, fontsize=6.5)
    ax.set_ylim(0, 1)
    ax.set_ylabel("Score")
    ax.legend(frameon=False, ncol=2, loc="upper left", fontsize=7)
    fig.tight_layout()
    fig.savefig(HERE / "fig_flags.png", dpi=300)


def fig_twitter():
    rows = [("Community\n(Reddit)", 0.514), ("Stress\n(Reddit)", 0.551), ("Crisis\n(Reddit)", 0.463), ("Trained on\ntweets", 0.872)]
    fig, ax = plt.subplots(figsize=(3.4, 1.7))
    ax.bar([r[0] for r in rows], [r[1] for r in rows], color=[GREY, GREY, GREY, TEAL], width=0.55)
    ax.axhline(0.5, color=ORANGE, lw=1, ls="--")
    ax.text(3.35, 0.52, "guessing", color=ORANGE, fontsize=7, ha="right")
    ax.set_ylim(0, 1)
    ax.set_ylabel("Test AUC")
    ax.tick_params(axis="x", labelsize=7)
    fig.tight_layout()
    fig.savefig(HERE / "fig_twitter.png", dpi=300)


if __name__ == "__main__":
    fig_flags()
    fig_twitter()
    print("wrote fig_flags.png, fig_twitter.png")
