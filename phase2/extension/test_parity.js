// node phase2/extension/test_parity.js : checks the browser model gives the same answers as Python
const fs = require("fs"), path = require("path");
const GF = require("./model.js");
global.fetch = async p => ({ json: async () => JSON.parse(fs.readFileSync(path.join(__dirname, p))) });
(async () => {
  await GF.load("model.json");
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "tool", "reference.json")));
  let worst = 0;
  for (const r of ref) {
    const p = GF.predict(r.text);
    const diff = Math.max(...p.probs.map((v, k) => Math.abs(v - r.probs[k])));
    worst = Math.max(worst, diff);
    console.log(p.label, p.prob.toFixed(3), "why:", p.why.join(", "), "| python top:", r.full_model_top);
  }
  console.log("max probability difference vs Python:", worst.toFixed(4), worst < 0.01 ? "PASS" : "FAIL");
})();

// binary models (stress, crisis)
(async () => {
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "tool", "reference_binary.json")));
  for (const r of ref) {
    await GF.loadBinary(r.model, r.model + ".json");
    let worst = 0;
    r.texts.forEach((t, i) => { const b = GF.binary(r.model, t); worst = Math.max(worst, Math.abs(b.p - r.probs[i])); console.log(r.model, b.p.toFixed(3), b.flag ? "FLAG" : "", "why:", b.why.join(", "), "|", t.slice(0, 45)); });
    console.log(r.model, "max difference vs Python:", worst.toFixed(4), worst < 0.01 ? "PASS" : "FAIL");
  }
})();
