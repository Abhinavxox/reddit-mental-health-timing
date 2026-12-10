// The three Gentle Flag models, run in the browser (same maths as scikit-learn; checked in phase2/extension/test_parity.js).
const CRISIS_PHRASES = ["kill myself", "end my life", "want to die", "suicide", "suicidal", "self harm", "cut myself", "no reason to live", "overdose", "better off dead"];
let M = null;

async function get(name) {
  const m = await (await fetch(`/models/${name}.json`)).json();
  m.index = new Map(m.terms.map((t, i) => [t, i]));
  return m;
}

export async function loadModels() {
  if (!M) M = Object.fromEntries(await Promise.all(["model", "stress", "crisis"].map(async (n) => [n, await get(n)])));
  return M;
}

function vectorize(text, m) {
  const toks = text.toLowerCase().match(/[\p{L}\p{N}_]{2,}/gu) || [];
  const grams = toks.concat(toks.slice(0, -1).map((t, i) => t + " " + toks[i + 1]));
  const tf = new Map();
  for (const g of grams) if (m.index.has(g)) tf.set(g, (tf.get(g) || 0) + 1);
  const x = new Map();
  let n = 0;
  for (const [g, c] of tf) { const j = m.index.get(g); const v = (1 + Math.log(c)) * m.idf[j]; x.set(j, v); n += v * v; }
  n = Math.sqrt(n) || 1;
  for (const [j, v] of x) x.set(j, v / n);
  return x;
}

function binary(text, m) {
  const x = vectorize(text, m);
  let s = m.intercept;
  for (const [j, v] of x) s += v * m.coef[j];
  const p = 1 / (1 + Math.exp(-s));
  const why = [...x].map(([j, v]) => [m.terms[j], v * m.coef[j]]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
  return { p, why, flag: p >= m.threshold };
}

export function score(text) {
  const m = M.model;
  const x = vectorize(text, m);
  const logits = m.labels.map((_, k) => { let s = m.intercept[k]; for (const [j, v] of x) s += v * m.coef[k][j]; return s; });
  const mx = Math.max(...logits), ex = logits.map((l) => Math.exp(l - mx)), z = ex.reduce((a, b) => a + b, 0);
  const probs = ex.map((e) => e / z);
  const top = probs.indexOf(Math.max(...probs));
  const why = [...x].map(([j, v]) => [m.terms[j], v * m.coef[top][j]]).filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([t]) => t);
  const st = binary(text, M.stress), cr = binary(text, M.crisis);
  const phrases = CRISIS_PHRASES.filter((p) => text.toLowerCase().includes(p));
  const attention = phrases.length > 0 || cr.flag;
  return {
    text,
    community: probs[top] >= 0.4 ? m.labels[top] : null,
    community_prob: probs[top],
    probs: Object.fromEntries(m.labels.map((l, k) => [l, probs[k]])),
    community_words: why,
    stress: st.p,
    stress_level: st.p >= 0.7 ? "high" : st.p >= 0.5 ? "medium" : "low",
    crisis: cr.p,
    crisis_words: attention ? cr.why : [],
    crisis_phrases: phrases,
    attention,
  };
}

const clean = (t) => (t || "").replace(/https?:\/\/\S+/g, "").replace(/(^|\s)@\w+/g, "$1@user").replace(/\s+/g, " ").trim();

function walk(children, out) {
  for (const c of children || []) {
    if (c.kind !== "t1") continue;
    const d = c.data;
    if (d.body && !["[removed]", "[deleted]"].includes(d.body)) out.push({ kind: "comment", text: clean(d.body) });
    if (d.replies && d.replies.data) walk(d.replies.data.children, out);
  }
}

// Turns pasted text into items: a Reddit page saved as JSON, several posts split by blank lines, or one post.
export function itemsFrom(raw) {
  raw = raw.trim();
  if (raw.startsWith("[") || raw.startsWith("{")) {
    let data;
    try { data = JSON.parse(raw); } catch { throw new Error("That looks like JSON but could not be read. Copy the whole Reddit .json page."); }
    if (Array.isArray(data) && data.length === 2) {
      const d = data[0].data.children[0].data;
      const out = [{ kind: "post", text: clean(d.title + " " + (d.selftext || "")) }];
      walk(data[1].data.children, out);
      return { source: `r/${d.subreddit} thread`, items: out.slice(0, 300) };
    }
    if (data.kind === "Listing") return { source: "subreddit page", items: data.data.children.map((c) => ({ kind: "post", text: clean(c.data.title + " " + (c.data.selftext || "")) })) };
    throw new Error("That is not a Reddit page. Open the thread, add .json to the end of its address, and copy the whole page.");
  }
  const parts = raw.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return parts.length > 1
    ? { source: `${parts.length} posts`, items: parts.map((t) => ({ kind: "post", text: clean(t) })) }
    : { source: "one post", items: [{ kind: "post", text: clean(raw) }] };
}

export function summarize(items) {
  const scored = items.filter((i) => i.text.split(/\s+/).length >= 3).map((i) => ({ ...score(i.text), kind: i.kind }));
  scored.sort((a, b) => (b.attention - a.attention) || (b.crisis - a.crisis) || (b.stress - a.stress));
  const count = (f) => scored.filter(f).length;
  const comm = {};
  for (const s of scored) { const k = s.community || "no clear match"; comm[k] = (comm[k] || 0) + 1; }
  return {
    total: scored.length,
    attention: count((s) => s.attention),
    stress: { high: count((s) => s.stress_level === "high"), medium: count((s) => s.stress_level === "medium"), low: count((s) => s.stress_level === "low") },
    communities: Object.fromEntries(Object.entries(comm).sort((a, b) => b[1] - a[1])),
    items: scored,
  };
}
