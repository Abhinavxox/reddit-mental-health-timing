"""Do our Reddit models work on Twitter? (jingjietan/twitter-depression on Hugging Face: 20,000 tweets labelled depressed / not depressed)

1. Zero-shot: the Reddit-trained models score the test tweets with no retraining.
   Scores used: P(depression community) from Method A, the stress model, the crisis model.
   Threshold for accuracy/F1 is chosen on the validation tweets.
2. In-domain baseline: the same kind of model (TF-IDF + logistic regression) trained on Twitter train tweets.
AUC 0.5 = guessing, 1.0 = perfect. 95% bootstrap intervals over test tweets.

python phase2/twitter_generalize.py      writes phase2/results/twitter_results.md
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "phase2" / "app" / "backend"))
from scorer import score  # noqa: E402

RAW = ROOT / "phase2" / "data" / "raw" / "twitter_depression"
OUT = ROOT / "phase2" / "results"
rng = np.random.default_rng(0)


def clean(s):
    return s.str.replace(r"https?://\S+", " ", regex=True).str.replace(r"@\w+", "@user", regex=True).str.replace(r"^RT\s+", "", regex=True)


def auc_ci(y, p, B=1000):
    vals = []
    for _ in range(B):
        i = rng.integers(0, len(y), len(y))
        if len(set(y[i])) == 2:
            vals.append(roc_auc_score(y[i], p[i]))
    return np.percentile(vals, 2.5), np.percentile(vals, 97.5)


def evaluate(name, yv, pv, yt, pt):
    ths = np.quantile(pv, np.linspace(0.05, 0.95, 91))
    th = max(ths, key=lambda t: f1_score(yv, pv >= t))
    lo, hi = auc_ci(yt, pt)
    return {"model": name, "test_auc": roc_auc_score(yt, pt), "auc_ci_low": lo, "auc_ci_high": hi,
            "accuracy": accuracy_score(yt, pt >= th), "f1": f1_score(yt, pt >= th)}


def main():
    d = {s: pd.read_parquet(RAW / f"{s}.parquet") for s in ["train", "validation", "test"]}
    for s in d:
        d[s]["text"] = clean(d[s].post_text.astype(str))
        d[s]["y"] = d[s].label.astype(int)
    rows = []
    sc = {s: [score(t) for t in d[s].text] for s in ["validation", "test"]}
    for key, name in [("depression", "Reddit model A: P(depression community)"), ("stress", "Reddit stress model (Dreaddit)"), ("crisis", "Reddit crisis-language model")]:
        get = (lambda r: r["probs"]["depression"]) if key == "depression" else (lambda r, k=key: r[k])
        pv = np.array([get(r) for r in sc["validation"]]); pt = np.array([get(r) for r in sc["test"]])
        rows.append({"setting": "zero-shot (trained on Reddit)", **evaluate(name, d["validation"].y.values, pv, d["test"].y.values, pt)})
    known = np.mean([r["known_words"] >= 3 for r in sc["test"]])
    best = None
    for C in (0.3, 1, 3, 10):
        vec = TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)
        X = vec.fit_transform(d["train"].text)
        lr = LogisticRegression(C=C, max_iter=2000).fit(X, d["train"].y)
        pv = lr.predict_proba(vec.transform(d["validation"].text))[:, 1]
        a = roc_auc_score(d["validation"].y, pv)
        if best is None or a > best[0]:
            best = (a, vec, lr, pv)
    _, vec, lr, pv = best
    pt = lr.predict_proba(vec.transform(d["test"].text))[:, 1]
    rows.append({"setting": "in-domain (trained on Twitter)", **evaluate("TF-IDF + LR trained on tweets", d["validation"].y.values, pv, d["test"].y.values, pt)})
    res = pd.DataFrame(rows).round(3)
    res.to_csv(OUT / "twitter_results.csv", index=False)
    lens = d["test"].text.str.split().str.len()
    (OUT / "twitter_results.md").write_text(f"""# Do our Reddit models work on Twitter?

Data: jingjietan/twitter-depression (Hugging Face), {sum(len(x) for x in d.values()):,} tweets, labelled depressed / not depressed, balanced. Test set: {len(d['test']):,} tweets.
Tweets are short (median {int(lens.median())} words; Reddit posts in our data are about ten times longer), and only {known:.0%} of test tweets contain 3 or more words our Reddit models know.
The labels are noisy (for example "Rt for a follow" is labelled depressed), so no model can be near perfect.

{res.to_markdown(index=False)}

AUC: 0.5 = guessing, 1.0 = perfect. Accuracy and F1 use a threshold chosen on the validation tweets.
""")
    print((OUT / "twitter_results.md").read_text())


if __name__ == "__main__":
    main()
