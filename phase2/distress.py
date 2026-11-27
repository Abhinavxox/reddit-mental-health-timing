"""Distress (stress) scorer trained on Dreaddit (Turcan and McKeown 2019): Reddit posts labelled stressed / not stressed by human annotators.

This replaces word counts with a trained measure. Local version: TF-IDF + logistic regression (fast, laptop).
A MentalRoBERTa version for Colab is in phase2/notebooks/distress_colab.ipynb.

python phase2/distress.py        trains, reports test scores, saves phase2/results/distress_model.joblib
from distress import stress_prob  ->  probability that each text is stressed
"""
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
from sklearn.pipeline import make_pipeline

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "phase2" / "data" / "raw" / "dreaddit"
MODEL = ROOT / "phase2" / "results" / "distress_model.joblib"


def train():
    tr, te = pd.read_parquet(RAW / "train.parquet"), pd.read_parquet(RAW / "test.parquet")
    best = None
    for C in (0.3, 1, 3):  # choose C by 5-fold cross-validation on train only
        from sklearn.model_selection import cross_val_score
        pipe = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), LogisticRegression(C=C, max_iter=2000))
        s = cross_val_score(pipe, tr.text, tr.label, cv=5, scoring="f1").mean()
        if best is None or s > best[0]:
            best = (s, C, pipe)
    pipe = best[2].fit(tr.text, tr.label)
    p = pipe.predict_proba(te.text)[:, 1]
    res = {"C": best[1], "cv_f1": round(best[0], 3), "test_f1": round(f1_score(te.label, p > 0.5), 3), "test_acc": round(accuracy_score(te.label, p > 0.5), 3), "test_auc": round(roc_auc_score(te.label, p), 3), "n_train": len(tr), "n_test": len(te)}
    MODEL.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipe, MODEL)
    return res


ROBERTA_DIR = ROOT / "phase2" / "results" / "distress_roberta"
_pipe = None


def train_roberta(name="mental/mental-roberta-base", epochs=3, lr=2e-5, max_len=256):
    """Fine-tune MentalRoBERTa on Dreaddit (run on a GPU, e.g. Colab). Saves the model to phase2/results/distress_roberta."""
    import torch
    from transformers import AutoModelForSequenceClassification, AutoTokenizer, get_linear_schedule_with_warmup
    torch.manual_seed(0)
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    tr, te = pd.read_parquet(RAW / "train.parquet"), pd.read_parquet(RAW / "test.parquet")
    tok = AutoTokenizer.from_pretrained(name)
    model = AutoModelForSequenceClassification.from_pretrained(name, num_labels=2).to(dev)
    enc = tok(tr.text.tolist(), truncation=True, max_length=max_len, padding=True, return_tensors="pt")
    y = torch.tensor(tr.label.values)
    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.01)
    steps = epochs * ((len(y) + 15) // 16)
    sched = get_linear_schedule_with_warmup(opt, int(0.06 * steps), steps)
    model.train()
    for _ in range(epochs):
        perm = torch.randperm(len(y))
        for i in range(0, len(y), 16):
            idx = perm[i:i + 16]
            out = model(input_ids=enc["input_ids"][idx].to(dev), attention_mask=enc["attention_mask"][idx].to(dev), labels=y[idx].to(dev))
            out.loss.backward(); opt.step(); sched.step(); opt.zero_grad()
    ROBERTA_DIR.mkdir(parents=True, exist_ok=True)
    model.save_pretrained(ROBERTA_DIR); tok.save_pretrained(ROBERTA_DIR)
    global _pipe
    _pipe = None
    p = _roberta_scores(te.text.tolist())
    return {"test_f1": round(f1_score(te.label, p > 0.5), 3), "test_acc": round(accuracy_score(te.label, p > 0.5), 3), "test_auc": round(roc_auc_score(te.label, p), 3)}


_rob = None


def _roberta_scores(texts, bs=128, max_len=256):
    import torch
    from transformers import AutoModelForSequenceClassification, AutoTokenizer
    global _rob
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    if _rob is None:
        _rob = (AutoTokenizer.from_pretrained(ROBERTA_DIR), AutoModelForSequenceClassification.from_pretrained(ROBERTA_DIR).to(dev).eval())
        if dev == "cuda":
            _rob[1].half()
    tok, model = _rob
    out = []
    with torch.no_grad():
        for i in range(0, len(texts), bs):
            e = tok(texts[i:i + bs], truncation=True, max_length=max_len, padding=True, return_tensors="pt").to(dev)
            out.append(torch.softmax(model(**e).logits.float(), 1)[:, 1].cpu().numpy())
    return np.concatenate(out) if out else np.array([])


def stress_prob(texts):
    """Probability each text is stressed. Uses the MentalRoBERTa model if DISTRESS=roberta and it has been trained, else TF-IDF."""
    import os
    texts = pd.Series(texts).fillna("").str.slice(0, 5000)
    if os.environ.get("DISTRESS") == "roberta" and ROBERTA_DIR.exists():
        return _roberta_scores(texts.tolist())
    global _pipe
    if _pipe is None:
        _pipe = joblib.load(MODEL)
    return _pipe.predict_proba(texts)[:, 1]


if __name__ == "__main__":
    print(train())
