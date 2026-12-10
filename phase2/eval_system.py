"""Phase II system evaluation: baseline, ablation, failure cases and cost of the Gentle Flag attention flag.

Uses the same author-held-out test split as phase2/tool/export_crisis.py (same seeds), so the crisis model has
never seen these authors. Needs the Low et al. data in phase1/data/low2020 (see phase1/data/download_data.sh).

    python phase2/eval_system.py

Writes phase2/results/system_eval.md
"""
import sys
import time
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "phase2" / "tool"))
sys.path.insert(0, str(ROOT / "phase2" / "app" / "backend"))
from export_crisis import NEG, posts  # noqa: E402
from scorer import CRISIS, CRISIS_PHRASES, score  # noqa: E402

PREVALENCE = 0.05  # assumed share of crisis-style posts in a real queue, to show what precision would look like


def test_set():
    pos = posts("suicidewatch", 20000)
    neg = pd.concat([posts(s, 20000 // len(NEG) + 1, seed=1) for s in NEG])
    df = pd.concat([pos.assign(y=1), neg.assign(y=0)]).reset_index(drop=True)
    tr, rest = next(GroupShuffleSplit(n_splits=1, test_size=0.3, random_state=0).split(df, groups=df.author))
    va, te = next(GroupShuffleSplit(n_splits=1, test_size=0.5, random_state=0).split(df.iloc[rest], groups=df.iloc[rest].author))
    return df.iloc[rest].iloc[te].reset_index(drop=True)


def row(name, y, pred):
    tp = int(((pred == 1) & (y == 1)).sum())
    fp = int(((pred == 1) & (y == 0)).sum())
    fn = int(((pred == 0) & (y == 1)).sum())
    tn = int(((pred == 0) & (y == 0)).sum())
    rec = tp / (tp + fn)
    fpr = fp / (fp + tn)
    adj = rec * PREVALENCE / (rec * PREVALENCE + fpr * (1 - PREVALENCE)) if (rec * PREVALENCE + fpr) else 0
    return {"method": name, "recall": round(rec, 3), "precision": round(precision_score(y, pred), 3), "f1": round(f1_score(y, pred), 3),
            "false alarm rate": round(fpr, 3), f"precision at {int(PREVALENCE * 100)}% prevalence": round(adj, 3)}


def main():
    te = test_set()
    y = te.y.values
    t0 = time.time()
    out = [score(t) for t in te.post]
    secs = time.time() - t0
    crisis = np.array([o["crisis"] for o in out])
    stress = np.array([o["stress"] for o in out])
    phrase = np.array([bool(o["crisis_phrases"]) for o in out])
    full = np.array([o["attention"] for o in out])

    rows = [
        row("keyword list only (baseline)", y, phrase.astype(int)),
        row("stress model only (stress >= 0.7)", y, (stress >= 0.7).astype(int)),
        row("crisis model only", y, (crisis >= CRISIS["threshold"]).astype(int)),
        row("keywords + crisis model (shipped)", y, full.astype(int)),
    ]
    table = pd.DataFrame(rows)
    auc = {"crisis model": roc_auc_score(y, crisis), "stress model": roc_auc_score(y, stress)}

    fp = te[(full == 1) & (y == 0)].assign(crisis=crisis[(full == 1) & (y == 0)])
    fn = te[(full == 0) & (y == 1)].assign(crisis=crisis[(full == 0) & (y == 1)])

    def show(d, n):
        d = d.sample(min(n, len(d)), random_state=3)
        return "\n".join(f"- ({r.subreddit}, crisis score {r.crisis:.2f}) {' '.join(r.post.split())[:170]}" for r in d.itertuples())

    fp_by_sub = fp.subreddit.value_counts().head(5).to_dict()
    md = [
        "# System evaluation of the Gentle Flag attention flag",
        "",
        f"Test set: {len(te)} posts from authors the crisis model never saw (positives: r/SuicideWatch, negatives: 12 other communities). "
        f"Crisis-style = positive. The flag is shipped as: keyword list OR crisis model above its threshold ({CRISIS['threshold']}).",
        "",
        "## Baseline and ablation",
        table.to_markdown(index=False),
        "",
        f"AUC (no threshold): crisis model {auc['crisis model']:.3f}, stress model {auc['stress model']:.3f}.",
        f"The test set is about 50% positives. In a real community crisis-style posts are rare, so the last column shows precision if only {int(PREVALENCE * 100)}% of posts were positive.",
        "",
        "## Where it fails",
        f"False alarms by community: {fp_by_sub}",
        "",
        "Missed crisis-style posts (examples):",
        show(fn, 6),
        "",
        "False alarms (examples):",
        show(fp, 6),
        "",
        "## Cost",
        f"- Scoring {len(te)} posts with all three models in plain Python: {secs:.1f} s ({1000 * secs / len(te):.2f} ms per post), one CPU core, no GPU.",
        "- Model files: community 1.27 MB, stress 0.39 MB, crisis 0.39 MB (JSON, linear models), so they also run in the browser.",
        "- Training: seconds to minutes on a laptop (TF-IDF + logistic regression). Phase I's MentalRoBERTa needed a Colab T4 GPU.",
    ]
    out_path = ROOT / "phase2" / "results" / "system_eval.md"
    out_path.write_text("\n".join(md) + "\n")
    print("\n".join(md))


if __name__ == "__main__":
    main()
