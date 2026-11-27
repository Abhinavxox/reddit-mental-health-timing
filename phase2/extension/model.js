// Gentle Flag: runs the Phase I Method A model (TF-IDF + logistic regression) in the browser. Nothing leaves the page.
const GF = (() => {
  let M = null, index = null;
  const BIN = {};  // binary models: stress, crisis
  const CRISIS = ["kill myself", "end my life", "want to die", "suicide", "suicidal", "self harm", "cut myself", "no reason to live", "overdose", "better off dead"];

  async function load(url) {
    if (M) return M;
    M = await (await fetch(url)).json();
    index = new Map(M.terms.map((t, i) => [t, i]));
    return M;
  }

  async function loadBinary(name, url) {
    const m = await (await fetch(url)).json();
    m.index = new Map(m.terms.map((t, i) => [t, i]));
    BIN[name] = m;
  }

  function vectorize(text, idx, idf) {
    const toks = text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [];
    const grams = toks.slice();
    for (let i = 0; i + 1 < toks.length; i++) grams.push(toks[i] + " " + toks[i + 1]);
    const tf = new Map();
    for (const g of grams) if (idx.has(g)) tf.set(g, (tf.get(g) || 0) + 1);
    const x = new Map();
    let norm = 0;
    for (const [g, c] of tf) { const j = idx.get(g); const v = (1 + Math.log(c)) * idf[j]; x.set(j, v); norm += v * v; }
    norm = Math.sqrt(norm) || 1;
    for (const [j, v] of x) x.set(j, v / norm);
    return x;
  }

  function binary(name, text) {
    const m = BIN[name];
    if (!m) return null;
    const x = vectorize(text, m.index, m.idf);
    let s = m.intercept;
    for (const [j, v] of x) s += v * m.coef[j];
    const p = 1 / (1 + Math.exp(-s));
    const why = [...x].map(([j, v]) => [m.terms[j], v * m.coef[j]]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
    return { p, flag: p >= m.threshold, why };
  }

  // same tokens as scikit-learn: lowercase, words of 2+ letters/digits, unigrams and bigrams
  function features(text) {
    const toks = text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [];
    const grams = toks.slice();
    for (let i = 0; i + 1 < toks.length; i++) grams.push(toks[i] + " " + toks[i + 1]);
    const tf = new Map();
    for (const g of grams) if (index.has(g)) tf.set(g, (tf.get(g) || 0) + 1);
    const x = new Map();
    let norm = 0;
    for (const [g, c] of tf) { const j = index.get(g); const v = (1 + Math.log(c)) * M.idf[j]; x.set(j, v); norm += v * v; }
    norm = Math.sqrt(norm) || 1;
    for (const [j, v] of x) x.set(j, v / norm);
    return x;
  }

  function predict(text) {
    const x = features(text);
    const logits = M.labels.map((_, k) => { let s = M.intercept[k]; for (const [j, v] of x) s += v * M.coef[k][j]; return s; });
    const mx = Math.max(...logits), ex = logits.map(l => Math.exp(l - mx)), z = ex.reduce((a, b) => a + b, 0);
    const probs = ex.map(e => e / z);
    const top = probs.indexOf(Math.max(...probs));
    const why = [...x].map(([j, v]) => [M.terms[j], v * M.coef[top][j]]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
    const lower = text.toLowerCase();
    const crisis = CRISIS.filter(p => lower.includes(p));
    return { label: M.labels[top], prob: probs[top], probs, why, crisis, words: x.size, stress: binary("stress", text), crisisModel: binary("crisis", text) };
  }

  return { load, loadBinary, predict, binary };
})();
if (typeof module !== "undefined") module.exports = GF;
