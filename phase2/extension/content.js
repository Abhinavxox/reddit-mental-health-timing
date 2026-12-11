// Adds a small, quiet note to Reddit posts and comments, and a summary box in the corner.
// It never posts, votes, messages or stores anything; it only reads the page you are looking at.
// Model: "light" runs here in the browser; "roberta" asks the local server on this laptop (see background.js).
(async () => {
  await GF.load(chrome.runtime.getURL("model.json"));
  await GF.loadBinary("stress", chrome.runtime.getURL("stress.json"));
  await GF.loadBinary("crisis", chrome.runtime.getURL("crisis.json"));
  const { engine = "light" } = await chrome.storage.local.get("engine");
  let using = engine;
  const seen = new WeakSet();
  const stats = { checked: 0, attention: 0, high: 0 };
  let queue = [];
  let timer = null;

  function textOf(el) {
    if (el.matches("shreddit-post, div.thing.link")) {
      const title = el.getAttribute("post-title") || el.querySelector("a.title, [slot='title']")?.innerText || "";
      const body = el.querySelector("[slot='text-body'], .usertext-body, .md")?.innerText || "";
      return (title + " " + body).trim();
    }
    return (el.querySelector(":scope > [slot='comment'], :scope > .entry .usertext-body")?.innerText || "").trim();
  }

  const panel = document.createElement("div");
  panel.className = "gf-panel";
  document.body.appendChild(panel);
  function render() {
    const name = using === "roberta" ? "MentalRoBERTa (this laptop)" : "Light model";
    panel.innerHTML = `<b>Gentle Flag</b> <span class="gf-model">· ${name}</span><br>${stats.checked} checked · <span class="${stats.attention ? "gf-warn" : ""}">${stats.attention} may need attention</span> · ${stats.high} high stress`
      + (stats.attention ? `<br><a href="https://988.ca" target="_blank" rel="noopener">Crisis resources: call or text 988</a>` : "")
      + (using !== engine ? `<br><small>MentalRoBERTa not available (start the server and click Load), using the light model.</small>` : "");
  }

  // Both models give the same shape: { attention, crisis (0-1), why[], stress (0-1), community, communityProb, communityWhy[], phrases[] }
  function light(text) {
    const r = GF.predict(text);
    if (r.words < 3) return null;
    return { attention: !!(r.crisis.length || (r.crisisModel && r.crisisModel.flag)), crisis: r.crisisModel.p, why: r.crisisModel.why, phrases: r.crisis,
      stress: r.stress ? r.stress.p : 0, community: r.prob >= 0.4 ? r.label : null, communityProb: r.prob, communityWhy: r.why };
  }
  const fromServer = (r) => r && { attention: r.attention, crisis: r.crisis, why: r.crisis_words, phrases: r.crisis_phrases,
    stress: r.stress, community: r.community, communityProb: r.community_prob, communityWhy: r.community_words };

  function show(el, r) {
    if (!r) return;
    const stress = r.stress >= 0.7 ? "high" : r.stress >= 0.5 ? "medium" : "low";
    stats.checked++; if (r.attention) stats.attention++; if (stress === "high") stats.high++;
    const b = document.createElement("div");
    b.className = "gf-badge" + (r.attention ? " gf-crisis" : "");
    b.innerHTML = r.attention
      ? `<b>May need attention</b> · crisis-like language (${Math.round(r.crisis * 100)}%)${r.phrases.length ? ", words: " + r.phrases.join(", ") : ""} · why: ${r.why.join(", ") || "-"} · <a href="https://988.ca" target="_blank" rel="noopener">988 resources</a>`
      : !r.community ? `No clear match to a mental-health community · stress: ${stress}`
      : `Resembles <b>${r.community}</b> posts (${Math.round(r.communityProb * 100)}%) · stress: ${stress}` + (r.communityWhy.length ? ` · why: ${r.communityWhy.join(", ")}` : "");
    b.title = "Gentle Flag research prototype. Not a diagnosis. A human decides." + (using === "roberta" ? " Model: MentalRoBERTa." : " Model: light.");
    el.prepend(b);
    render();
  }

  async function flush() {
    timer = null;
    const batch = queue.splice(0, 50);
    if (!batch.length) return;
    if (using === "roberta") {
      const res = await chrome.runtime.sendMessage({ type: "score", texts: batch.map((x) => x.text) }).catch(() => null);
      if (res && res.ok) { batch.forEach((x, i) => show(x.el, fromServer(res.results[i]))); }
      else { using = "light"; batch.forEach((x) => show(x.el, light(x.text))); }
    } else {
      batch.forEach((x) => show(x.el, light(x.text)));
    }
    if (queue.length) timer = setTimeout(flush, 0);
  }

  function enqueue(el) {
    if (seen.has(el)) return;
    seen.add(el);
    const text = textOf(el);
    if (text.split(/\s+/).length < 5) return;
    queue.push({ el, text });
    if (!timer) timer = setTimeout(flush, 300);
  }

  const scan = () => document.querySelectorAll("shreddit-post, div.thing.link, shreddit-comment, div.thing.comment").forEach(enqueue);
  render();
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
