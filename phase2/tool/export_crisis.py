"""Two extra models for the Gentle Flag extension, exported to JSON:

1. crisis.json: crisis-like language. Positive = r/SuicideWatch posts, negative = other mental-health and control
   subreddits (Low et al. 2020 Zenodo data). Split by AUTHOR so the same person is never in train and test.
   The threshold is chosen on validation authors to catch 80% of SuicideWatch posts.
2. stress.json: the Dreaddit stress model (human labels), from phase2/distress.py.

These are community and stress signals, not risk assessments. A human decides.

python phase2/tool/export_crisis.py
"""
import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import GroupShuffleSplit

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "phase1" / "data" / "low2020"
EXT = ROOT / "phase2" / "extension"
NEG = ["depression", "anxiety", "bpd", "bipolarreddit", "schizophrenia", "mentalhealth", "lonely", "fitness", "jokes", "relationships", "parenting", "meditation"]
KEEP = 15_000


def posts(sub, n, seed=0):
    frames = []
    for p in ["2019", "post", "2018", "pre"]:
        f = RAW / f"{sub}_{p}_features_tfidf_256.csv"
        if f.exists():
            frames.append(pd.read_csv(f, usecols=["author", "post"]))
    d = pd.concat(frames).dropna().drop_duplicates("post")
    d = d[d.post.str.split().str.len() >= 5]
    return d.sample(min(n, len(d)), random_state=seed).assign(subreddit=sub)


def export_binary(vec, lr, path, threshold, note, keep=KEEP):
    vocab = vec.get_feature_names_out()
    w = lr.coef_[0]
    idx = np.sort(np.argsort(-np.abs(w))[:keep])
    path.write_text(json.dumps({"terms": vocab[idx].tolist(), "idf": np.round(vec.idf_[idx], 4).tolist(), "coef": np.round(w[idx], 4).tolist(),
                                "intercept": round(float(lr.intercept_[0]), 4), "threshold": round(float(threshold), 4), "note": note}, separators=(",", ":")))
    return round(path.stat().st_size / 1e6, 2)


def main():
    pos = posts("suicidewatch", 20000)
    neg = pd.concat([posts(s, 20000 // len(NEG) + 1, seed=1) for s in NEG])
    df = pd.concat([pos.assign(y=1), neg.assign(y=0)]).reset_index(drop=True)
    gss = GroupShuffleSplit(n_splits=1, test_size=0.3, random_state=0)
    tr, rest = next(gss.split(df, groups=df.author))
    va, te = next(GroupShuffleSplit(n_splits=1, test_size=0.5, random_state=0).split(df.iloc[rest], groups=df.iloc[rest].author))
    tr, va, te = df.iloc[tr], df.iloc[rest].iloc[va], df.iloc[rest].iloc[te]
    vec = TfidfVectorizer(ngram_range=(1, 2), min_df=3, max_features=50_000, sublinear_tf=True)
    Xtr = vec.fit_transform(tr.post)
    lr = LogisticRegression(C=1, max_iter=2000).fit(Xtr, tr.y)
    pv = lr.predict_proba(vec.transform(va.post))[:, 1]
    thr = np.quantile(pv[va.y.values == 1], 0.2)  # catches 80% of SuicideWatch posts in validation
    pt = lr.predict_proba(vec.transform(te.post))[:, 1]
    res = {"train": len(tr), "val": len(va), "test": len(te), "threshold": round(float(thr), 3), "test_auc": round(roc_auc_score(te.y, pt), 3),
           "test_recall": round(recall_score(te.y, pt >= thr), 3), "test_precision": round(precision_score(te.y, pt >= thr), 3), "test_f1": round(f1_score(te.y, pt >= thr), 3)}
    mb = export_binary(vec, lr, EXT / "crisis.json", thr, "Crisis-like language: resembles r/SuicideWatch posts (Low et al. 2020). Not a risk assessment.")
    res["crisis_json_mb"] = mb
    pipe = joblib.load(ROOT / "phase2" / "results" / "distress_model.joblib")
    res["stress_json_mb"] = export_binary(pipe[0], pipe[1], EXT / "stress.json", 0.5, "Stress, trained on Dreaddit human labels (Turcan and McKeown 2019).")
    (ROOT / "phase2" / "results" / "crisis_model.json").write_text(json.dumps(res, indent=1))
    print(res)


if __name__ == "__main__":
    main()
