"""Export Method A (TF-IDF + logistic regression, text only) to JSON so it runs in the browser extension.

Trains on replicate 0, random split (train + validation), the Phase I setup, and writes
phase2/extension/model.json. Also writes reference predictions for a parity test with the JavaScript version.

python phase2/tool/export_model.py
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "phase1"))
sys.path.insert(0, str(ROOT / "phase1" / "src"))
from run import load  # noqa: E402
from models.tfidf_lr import TfidfLR  # noqa: E402

OUT = ROOT / "phase2" / "extension"
KEEP = 20_000  # keep the words with the largest weights, so the file stays small

EXAMPLES = [
    "My doctor raised my lamictal dose after a manic week and now I can't sleep",
    "I keep hearing voices at night and I'm scared to tell anyone",
    "My heart races before every exam and I feel like I can't breathe",
    "My fp ignored me today and I feel empty again",
]


def main():
    labels, train, val, test = load("kaggle", "random", 0)
    m = TfidfLR("text", seed=0).fit(train, val)
    vec, lr = m.vec, m.model
    vocab = vec.get_feature_names_out()
    keep = np.argsort(-np.abs(lr.coef_).max(0))[:KEEP]
    keep.sort()
    model = {
        "labels": labels,
        "ngram_max": 2,
        "token_pattern": r"\b\w\w+\b",
        "terms": vocab[keep].tolist(),
        "idf": np.round(vec.idf_[keep], 4).tolist(),
        "coef": np.round(lr.coef_[:, keep], 4).tolist(),
        "intercept": np.round(lr.intercept_, 4).tolist(),
        "note": "Method A from Phase I (TF-IDF + logistic regression, text only, trained on replicate 0). "
                "It predicts which community a post resembles, not a diagnosis or a risk level.",
    }
    (OUT / "model.json").write_text(json.dumps(model, separators=(",", ":")))
    # reference: same model restricted to the kept terms, to check the JavaScript version gives the same answer
    X = vec.transform(EXAMPLES)[:, keep]
    X = X.multiply(1 / np.sqrt(X.multiply(X).sum(1)).clip(1e-12)).tocsr()
    logits = X @ lr.coef_[:, keep].T + lr.intercept_
    p = np.exp(logits - logits.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    full = m.predict_proba(__import__("pandas").DataFrame({"text": EXAMPLES}))
    ref = [{"text": t, "probs": np.round(np.asarray(pi).ravel(), 4).tolist(), "full_model_top": labels[int(np.argmax(f))]} for t, pi, f in zip(EXAMPLES, p, full)]
    (ROOT / "phase2" / "tool" / "reference.json").write_text(json.dumps(ref, indent=1))
    print("kept terms", len(keep), "size MB", round((OUT / "model.json").stat().st_size / 1e6, 2))
    for r in ref:
        print(r["full_model_top"], max(r["probs"]), r["text"][:50])


if __name__ == "__main__":
    main()
