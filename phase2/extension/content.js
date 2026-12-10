// Adds a small, quiet note to Reddit posts and comments, and a summary box in the corner.
// It never posts, votes, messages or stores anything; it only reads the page you are looking at.
(async () => {
  await GF.load(chrome.runtime.getURL("model.json"));
  await GF.loadBinary("stress", chrome.runtime.getURL("stress.json"));
  await GF.loadBinary("crisis", chrome.runtime.getURL("crisis.json"));
  const seen = new WeakSet();
  const stats = { checked: 0, attention: 0, high: 0 };

  function textOf(el) {
    if (el.matches("shreddit-post, div.thing.link")) {
      const title = el.getAttribute("post-title") || el.querySelector("a.title, [slot='title']")?.innerText || "";
      const body = el.querySelector("[slot='text-body'], .usertext-body, .md")?.innerText || "";
      return (title + " " + body).trim();
    }
    // comments: new Reddit keeps the text in the comment slot, old Reddit in .usertext-body of this comment only
    return (el.querySelector(":scope > [slot='comment'], :scope > .entry .usertext-body")?.innerText || "").trim();
  }

  const panel = document.createElement("div");
  panel.className = "gf-panel";
  document.body.appendChild(panel);
  function render() {
    panel.innerHTML = `<b>Gentle Flag</b><br>${stats.checked} checked · <span class="${stats.attention ? "gf-warn" : ""}">${stats.attention} may need attention</span> · ${stats.high} high stress`
      + (stats.attention ? `<br><a href="https://988.ca" target="_blank" rel="noopener">Crisis resources: call or text 988</a>` : "");
  }

  function badge(el) {
    if (seen.has(el)) return;
    seen.add(el);
    const text = textOf(el);
    if (text.split(/\s+/).length < 5) return;
    const r = GF.predict(text);
    if (r.words < 3) return;
    const attention = r.crisis.length || (r.crisisModel && r.crisisModel.flag);
    const stress = r.stress ? (r.stress.p >= 0.7 ? "high" : r.stress.p >= 0.5 ? "medium" : "low") : "?";
    stats.checked++; if (attention) stats.attention++; if (stress === "high") stats.high++;
    const b = document.createElement("div");
    b.className = "gf-badge" + (attention ? " gf-crisis" : "");
    b.innerHTML = attention
      ? `<b>May need attention</b> · crisis-like language (${Math.round(r.crisisModel.p * 100)}%)${r.crisis.length ? ", words: " + r.crisis.join(", ") : ""} · why: ${r.crisisModel.why.join(", ")} · <a href="https://988.ca" target="_blank" rel="noopener">988 resources</a>`
      : r.prob < 0.4 ? `No clear match to a mental-health community · stress: ${stress}`
      : `Resembles <b>${r.label}</b> posts (${Math.round(r.prob * 100)}%) · stress: ${stress} · why: ${r.why.join(", ") || "no strong words"}`;
    b.title = "Gentle Flag research prototype. Not a diagnosis. A human decides.";
    el.prepend(b);
    render();
  }

  const scan = () => document.querySelectorAll("shreddit-post, div.thing.link, shreddit-comment, div.thing.comment").forEach(badge);
  render();
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
