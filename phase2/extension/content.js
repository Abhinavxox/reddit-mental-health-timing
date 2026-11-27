// Adds a small, quiet badge to Reddit posts. It never posts, votes, messages or stores anything.
(async () => {
  await GF.load(chrome.runtime.getURL("model.json"));
  await GF.loadBinary("stress", chrome.runtime.getURL("stress.json"));
  await GF.loadBinary("crisis", chrome.runtime.getURL("crisis.json"));
  const seen = new WeakSet();

  function postText(el) {
    // new Reddit (shreddit-post) or old Reddit (.thing)
    const title = el.getAttribute("post-title") || el.querySelector("a.title, [slot='title']")?.innerText || "";
    const body = el.querySelector("[slot='text-body'], .usertext-body, .md")?.innerText || "";
    return (title + " " + body).trim();
  }

  function badge(el) {
    if (seen.has(el)) return;
    seen.add(el);
    const text = postText(el);
    if (text.split(/\s+/).length < 5) return;
    const r = GF.predict(text);
    if (r.words < 3) return;
    const b = document.createElement("div");
    const attention = r.crisis.length || (r.crisisModel && r.crisisModel.flag);
    const stress = r.stress ? (r.stress.p >= 0.7 ? "high" : r.stress.p >= 0.5 ? "medium" : "low") : "?";
    b.className = "gf-badge" + (attention ? " gf-crisis" : "");
    b.innerHTML = attention
      ? `<b>May need attention</b> · crisis-like language (${Math.round(r.crisisModel.p * 100)}%)${r.crisis.length ? ", words: " + r.crisis.join(", ") : ""} · why: ${r.crisisModel.why.join(", ")} · <a href="https://988.ca" target="_blank" rel="noopener">988 resources</a>`
      : r.prob < 0.4 ? `No clear match to a mental-health community · stress: ${stress}`
      : `Resembles <b>${r.label}</b> posts (${Math.round(r.prob * 100)}%) · stress: ${stress} · why: ${r.why.join(", ") || "no strong words"}`;
    b.title = "Gentle Flag research prototype. Shows which community a post resembles, not a diagnosis. A human decides.";
    el.prepend(b);
  }

  const scan = () => document.querySelectorAll("shreddit-post, div.thing.link").forEach(badge);
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
