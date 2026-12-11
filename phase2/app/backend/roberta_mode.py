"""MentalRoBERTa mode: the frozen MentalRoBERTa encoder plus the heads from phase2/tool/train_roberta_heads.py.

Returns the same fields as scorer.score(), so the website can switch between the two.
The weights come from the Hugging Face cache on this laptop; nothing is downloaded once they are there.
"""
import os
import re
import time
from pathlib import Path

import numpy as np

NAME = "mental/mental-roberta-base"
HEADS = Path(__file__).parent / "roberta_heads.joblib"


class Encoder:
    def __init__(self, name=NAME, max_len=256):
        import torch
        from transformers import AutoModel, AutoTokenizer, logging

        logging.set_verbosity_error()
        if os.environ.get("GF_ONLINE") != "1":
            os.environ["HF_HUB_OFFLINE"] = "1"  # use the copy on this laptop, never wait for the network

        self.torch = torch
        self.device = "mps" if torch.backends.mps.is_available() else "cuda" if torch.cuda.is_available() else "cpu"
        self.tok = AutoTokenizer.from_pretrained(name)
        self.model = AutoModel.from_pretrained(name).to(self.device).eval()
        self.max_len = max_len

    def embed(self, texts, batch=32):
        out = []
        with self.torch.no_grad():
            for i in range(0, len(texts), batch):
                b = self.tok(texts[i:i + batch], padding=True, truncation=True, max_length=self.max_len, return_tensors="pt").to(self.device)
                h = self.model(**b).last_hidden_state
                m = b["attention_mask"].unsqueeze(-1).float()
                out.append(((h * m).sum(1) / m.sum(1)).float().cpu().numpy())
        return np.vstack(out) if out else np.zeros((0, 768))


class RobertaMode:
    def __init__(self):
        self.enc = None
        self.heads = None
        self.load_seconds = None

    @property
    def loaded(self):
        return self.enc is not None

    def status(self):
        return {"loaded": self.loaded, "heads_ready": HEADS.exists(), "device": self.enc.device if self.enc else None, "load_seconds": self.load_seconds}

    def load(self):
        if self.loaded:
            return self.status()
        import joblib

        if not HEADS.exists():
            raise FileNotFoundError("Run python phase2/tool/train_roberta_heads.py first.")
        t0 = time.time()
        self.heads = joblib.load(HEADS)
        self.enc = Encoder()
        self.enc.embed(["warm up"])
        self.load_seconds = round(time.time() - t0, 1)
        return self.status()

    def unload(self):
        self.enc = None
        self.heads = None
        import gc

        gc.collect()
        return self.status()

    def _why(self, text, head, base):
        """Words whose removal lowers the score the most (leave-one-word-out)."""
        words = list(dict.fromkeys(w for w in re.findall(r"[A-Za-z']{3,}", text)))[:40]
        if not words:
            return []
        variants = [re.sub(r"\b" + re.escape(w) + r"\b", "", text) for w in words]
        p = head.predict_proba(self.enc.embed(variants))[:, 1]
        drop = base - p
        return [w.lower() for w, d in sorted(zip(words, drop), key=lambda t: -t[1]) if d > 0][:5]

    def score_many(self, texts, phrases_list):
        h = self.heads
        X = self.enc.embed(texts)
        pc = h["community"].predict_proba(X)
        ps = h["stress"].predict_proba(X)[:, 1]
        pk = h["crisis"].predict_proba(X)[:, 1]
        out = []
        for i, t in enumerate(texts):
            top = int(np.argmax(pc[i]))
            attention = bool(phrases_list[i]) or bool(pk[i] >= h["crisis_threshold"])
            out.append({
                "community": h["labels"][top] if pc[i][top] >= 0.4 else None,
                "community_prob": round(float(pc[i][top]), 3),
                "probs": {l: round(float(p), 3) for l, p in zip(h["labels"], pc[i])},
                "community_words": [],
                "stress": round(float(ps[i]), 3),
                "stress_level": "high" if ps[i] >= 0.7 else "medium" if ps[i] >= 0.5 else "low",
                "crisis": round(float(pk[i]), 3),
                "crisis_words": self._why(t, h["crisis"], pk[i]) if attention else [],
                "crisis_phrases": phrases_list[i],
                "attention": attention,
                "known_words": len(t.split()),
                "model": "MentalRoBERTa",
            })
        return out
