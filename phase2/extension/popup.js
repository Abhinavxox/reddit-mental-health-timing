document.getElementById("go").onclick = async () => {
  await GF.load("model.json");
  const r = GF.predict(document.getElementById("t").value);
  const out = document.getElementById("out");
  const M = await GF.load("model.json");
  out.innerHTML = M.labels.map((l, k) => `<div class="row"><span>${l}</span><div class="bar" style="width:${Math.round(r.probs[k] * 200)}px"></div>${Math.round(r.probs[k] * 100)}%</div>`).join("")
    + `<p>Key words: ${r.why.join(", ") || "none"}</p>`
    + (r.crisis.length ? `<div class="crisis"><b>May need attention:</b> ${r.crisis.join(", ")}<br>Canada and US: call or text 988. A person should check this post.</div>` : "");
};
