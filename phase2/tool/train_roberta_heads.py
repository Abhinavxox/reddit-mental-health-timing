"""MentalRoBERTa mode for Gentle Flag.

The public MentalRoBERTa (mental/mental-roberta-base) is a language model with no classifier, so we keep it frozen,
turn each post into a 768-number vector (mean of the last layer), and train small logistic-regression heads on top,
with the same data and splits as the light models:
  community: Kaggle 6-class data, Phase I random split, replicate 0
  stress:    Dreaddit train / test
  crisis:    r/SuicideWatch vs 12 communities, split by author (same split as export_crisis.py)

Needs a Hugging Face login with access to mental/mental-roberta-base, and the data used by the light models.

    python phase2/tool/train_roberta_heads.py

Writes phase2/app/backend/roberta_heads.joblib (about 0.1 MB) and phase2/results/roberta_heads.md.
The model weights stay in the Hugging Face cache (~/.cache/huggingface), so the app loads them without downloading again.
"""
import os

os.environ.setdefault("OMP_NUM_THREADS", "1")  # torch and scikit-learn each bring OpenMP; on macOS this avoids a hang
import torch  # noqa: F401,E402  load torch before scikit-learn
import sys  # noqa: E402
import time  # noqa: E402
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "phase1"))
sys.path.insert(0, str(ROOT / "phase2" / "tool"))
sys.path.insert(0, str(ROOT / "phase2" / "app" / "backend"))
from export_crisis import NEG, posts  # noqa: E402
from roberta_mode import Encoder  # noqa: E402
from run import load  # noqa: E402

OUT = ROOT / "phase2" / "app" / "backend" / "roberta_heads.joblib"
RES = ROOT / "phase2" / "results" / "roberta_heads.md"


def crisis_split():
    pos = posts("suicidewatch", 20000)
    neg = pd.concat([posts(s, 20000 // len(NEG) + 1, seed=1) for s in NEG])
    df = pd.concat([pos.assign(y=1), neg.assign(y=0)]).reset_index(drop=True)
    tr, rest = next(GroupShuffleSplit(n_splits=1, test_size=0.3, random_state=0).split(df, groups=df.author))
    va, te = next(GroupShuffleSplit(n_splits=1, test_size=0.5, random_state=0).split(df.iloc[rest], groups=df.iloc[rest].author))
    return df.iloc[tr], df.iloc[rest].iloc[va], df.iloc[rest].iloc[te]


def main():
    enc = Encoder(max_len=128)
    t0 = time.time()
    lines = ["# MentalRoBERTa mode: frozen encoder + logistic-regression heads", ""]

    # community
    labels, tr, va, te = load("kaggle", "random", 0)
    col = "text" if "text" in tr.columns else "post"
    trs = tr.groupby("label", group_keys=False).apply(lambda d: d.sample(min(300, len(d)), random_state=0))
    tes = te.sample(min(600, len(te)), random_state=0)
    com = LogisticRegression(C=1, max_iter=3000).fit(enc.embed(trs[col].tolist()), trs.y)
    pc = com.predict(enc.embed(tes[col].tolist()))
    com_f1 = f1_score(tes.y, pc, average="macro")
    print("community done", flush=True)
    lines.append(f"- Community (6 classes): macro F1 {com_f1:.3f} on {len(tes)} test posts, trained on {len(trs)}.")

    # stress
    raw = ROOT / "phase2" / "data" / "raw" / "dreaddit"
    dtr, dte = pd.read_parquet(raw / "train.parquet"), pd.read_parquet(raw / "test.parquet")
    st = LogisticRegression(C=1, max_iter=3000).fit(enc.embed(dtr.text.tolist()), dtr.label)
    ps = st.predict_proba(enc.embed(dte.text.tolist()))[:, 1]
    print("stress done", flush=True)
    lines.append(f"- Stress (Dreaddit): F1 {f1_score(dte.label, ps > 0.5):.3f}, AUC {roc_auc_score(dte.label, ps):.3f} on {len(dte)} test posts.")

    # crisis
    ctr, cva, cte = crisis_split()
    ctr = ctr.sample(min(2000, len(ctr)), random_state=0)
    cva = cva.sample(min(800, len(cva)), random_state=0)
    cr = LogisticRegression(C=1, max_iter=3000).fit(enc.embed(ctr.post.tolist()), ctr.y)
    pv = cr.predict_proba(enc.embed(cva.post.tolist()))[:, 1]
    thr = float(np.quantile(pv[cva.y.values == 1], 0.2))  # catch 80% of SuicideWatch posts in validation, like the light model
    cte = cte.sample(min(2000, len(cte)), random_state=0)  # subset of the held-out authors, to keep it fast on a laptop
    pt = cr.predict_proba(enc.embed(cte.post.tolist()))[:, 1]
    yt = cte.y.values
    lines.append(f"- Crisis (held-out authors, {len(cte)} posts): AUC {roc_auc_score(yt, pt):.3f}, recall {recall_score(yt, pt >= thr):.3f}, "
                 f"precision {precision_score(yt, pt >= thr):.3f}, F1 {f1_score(yt, pt >= thr):.3f} (model only, no keyword list).")
    lines += ["", f"Total time on this laptop: {time.time() - t0:.0f} s (device: {enc.device})."]

    joblib.dump({"labels": labels, "community": com, "stress": st, "crisis": cr, "crisis_threshold": thr}, OUT)
    RES.write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
