const $ = (id) => document.getElementById(id);
const say = (t) => ($("status").innerHTML = `<small>${t}</small>`);

async function status() {
  const engine = $("engine").value;
  if (engine === "light") return say("Light model, runs in the browser. Reload the Reddit page to apply.");
  const s = await chrome.runtime.sendMessage({ type: "status" });
  if (!s || !s.ok) return say("Start the local server first: python phase2/app/backend/server.py");
  if (s.roberta.loaded) return say(`MentalRoBERTa is loaded (${s.roberta.device}). Reload the Reddit page to apply.`);
  say('MentalRoBERTa is not loaded. <button id="load">Load it now</button>');
  $("load").onclick = async () => {
    say("Loading… about 10 seconds");
    const r = await chrome.runtime.sendMessage({ type: "load" });
    r && r.ok ? status() : say(r ? r.error : "Could not load it.");
  };
}

chrome.storage.local.get("engine").then(({ engine = "light" }) => { $("engine").value = engine; status(); });
$("engine").onchange = async () => { await chrome.storage.local.set({ engine: $("engine").value }); status(); };

function showLight(text) {
  return (async () => {
    const M = await GF.load("model.json");
    await GF.loadBinary("stress", "stress.json");
    await GF.loadBinary("crisis", "crisis.json");
    const r = GF.predict(text);
    return { probs: Object.fromEntries(M.labels.map((l, k) => [l, r.probs[k]])), why: r.why, stress: r.stress.p, crisis: r.crisisModel.p,
      attention: !!(r.crisis.length || r.crisisModel.flag), phrases: r.crisis, cues: r.crisisModel.why };
  })();
}

$("go").onclick = async () => {
  const text = $("t").value;
  let r;
  if ($("engine").value === "roberta") {
    const res = await chrome.runtime.sendMessage({ type: "score", texts: [text] });
    if (!res || !res.ok) return say(res ? res.error : "The local server is not running.");
    const x = res.results[0];
    if (!x) return say("Write at least a few words.");
    r = { probs: x.probs, why: x.community_words, stress: x.stress, crisis: x.crisis, attention: x.attention, phrases: x.crisis_phrases, cues: x.crisis_words };
  } else {
    r = await showLight(text);
  }
  $("out").innerHTML = Object.entries(r.probs).map(([l, p]) => `<div class="row"><span>${l}</span><div class="bar" style="width:${Math.round(p * 200)}px"></div>${Math.round(p * 100)}%</div>`).join("")
    + (r.why.length ? `<p>Key words: ${r.why.join(", ")}</p>` : "")
    + `<p>Stress: ${Math.round(r.stress * 100)}% · crisis-like language: ${Math.round(r.crisis * 100)}%</p>`
    + (r.attention ? `<div class="crisis"><b>May need attention.</b> ${r.phrases.length ? "Crisis words: " + r.phrases.join(", ") + ". " : ""}${r.cues.length ? "Cues: " + r.cues.join(", ") + "." : ""}<br>Canada and US: call or text 988. A person should check this post.</div>` : "");
};
