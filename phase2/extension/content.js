// Adds a small, quiet badge to Reddit posts. It never posts, votes, messages or stores anything.
(async () => {
  await GF.load(chrome.runtime.getURL("model.json"));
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
    b.className = "gf-badge" + (r.crisis.length ? " gf-crisis" : "");
    b.innerHTML = r.crisis.length
      ? `<b>May need attention</b> · crisis words: ${r.crisis.join(", ")} · <a href="https://988.ca" target="_blank" rel="noopener">988 resources</a>`
      : `Resembles <b>${r.label}</b> posts (${Math.round(r.prob * 100)}%) · why: ${r.why.join(", ") || "no strong words"}`;
    b.title = "Gentle Flag research prototype. Shows which community a post resembles, not a diagnosis. A human decides.";
    el.prepend(b);
  }

  const scan = () => document.querySelectorAll("shreddit-post, div.thing.link").forEach(badge);
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
