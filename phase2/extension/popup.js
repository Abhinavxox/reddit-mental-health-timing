document.getElementById("go").onclick = async () => {
  await GF.load("model.json");
  await GF.loadBinary("stress", "stress.json");
  await GF.loadBinary("crisis", "crisis.json");
  const r = GF.predict(document.getElementById("t").value);
  const out = document.getElementById("out");
  const M = await GF.load("model.json");
  out.innerHTML = M.labels.map((l, k) => `<div class="row"><span>${l}</span><div class="bar" style="width:${Math.round(r.probs[k] * 200)}px"></div>${Math.round(r.probs[k] * 100)}%</div>`).join("")
    + `<p>Key words: ${r.why.join(", ") || "none"}</p>`
    + `<p>Stress: ${Math.round(r.stress.p * 100)}% · crisis-like language: ${Math.round(r.crisisModel.p * 100)}%</p>`
    + ((r.crisis.length || r.crisisModel.flag) ? `<div class="crisis"><b>May need attention.</b> ${r.crisis.length ? "Crisis words: " + r.crisis.join(", ") + ". " : ""}Model cues: ${r.crisisModel.why.join(", ")}.<br>Canada and US: call or text 988. A person should check this post.</div>` : "");
};
