// Talks to the local Gentle Flag server (python phase2/app/backend/server.py) for MentalRoBERTa mode.
// Only this laptop's server is contacted; nothing is sent anywhere else.
const SERVER = "http://127.0.0.1:8000";

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    try {
      if (msg.type === "status") {
        const r = await fetch(SERVER + "/api/models");
        reply({ ok: true, ...(await r.json()) });
      } else if (msg.type === "score") {
        const r = await fetch(SERVER + "/api/score_batch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: msg.texts, model: "roberta" }) });
        const j = await r.json();
        reply(r.ok ? { ok: true, results: j.results } : { ok: false, error: j.detail });
      } else if (msg.type === "load") {
        const r = await fetch(SERVER + "/api/models/roberta/load", { method: "POST" });
        const j = await r.json();
        reply(r.ok ? { ok: true, ...j } : { ok: false, error: j.detail });
      }
    } catch (e) {
      reply({ ok: false, error: "The local Gentle Flag server is not running." });
    }
  })();
  return true; // keep the channel open for the async reply
});
