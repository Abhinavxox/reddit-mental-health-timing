// Phase II presentation. Same look as the Phase I deck.
// npm install pptxgenjs, then: node phase2/slides/build_deck.js  ->  phase2/slides/Phase2_Gentle_Flag.pptx
const pptxgen = require("pptxgenjs");
const path = require("path");

const IMG = path.join(__dirname, "img");
const NAVY = "1B2A41", SLATE = "324A5F", TEAL = "2A9D8F", ORANGE = "E76F51", GREY = "6C7A89", LIGHT = "EEF2F6";
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
pres.title = "Gentle Flag: Phase II";
pres.theme = { headFontFace: "Cambria", bodyFontFace: "Calibri" };

pres.defineSlideMaster({ title: "CONTENT", background: { color: "FFFFFF" },
  objects: [{ placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9, h: 0.7, fontFace: "Cambria", fontSize: 28, bold: true, color: NAVY, align: "left", margin: 0 }, text: "" } }],
  slideNumber: { x: 9.2, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: GREY } });

function slide(title, notes) {
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
const bullets = (s, items, o) => s.addText(items.map(t => ({ text: t, options: { bullet: true, breakLine: true } })),
  Object.assign({ x: 0.5, y: 1.15, w: 9, h: 3.8, fontSize: 16, color: NAVY, valign: "top", paraSpaceAfter: 8, margin: 0 }, o));
const hdr = t => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: SLATE } } });
const table = (s, rows, o) => s.addTable(rows, Object.assign({ x: 0.5, y: 1.15, w: 9, fontSize: 12, color: NAVY, border: { type: "solid", pt: 0.5, color: "CBD5E1" }, margin: 0.06 }, o));
const box = (s, x, y, w, h, t, fill, color = "FFFFFF", fs = 12) => {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.06, fill: { color: fill }, line: { color: fill } });
  s.addText(t, { x, y, w, h, align: "center", valign: "middle", fontSize: fs, bold: true, color, margin: 4 });
};
const arrow = (s, x1, y1, x2, y2) => s.addShape(pres.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: GREY, width: 1.5, endArrowType: "triangle" } });

// 1 Title
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Gentle Flag", { x: 0.6, y: 0.9, w: 8.8, h: 0.8, fontFace: "Cambria", fontSize: 40, bold: true, color: "FFFFFF", margin: 0 });
  s.addText("Helping Reddit moderators notice posts that may need help, built on what Phase I taught us", { x: 0.6, y: 1.75, w: 8.8, h: 0.6, fontSize: 16, color: "CBD5E1", margin: 0 });
  s.addText("Abhinav Pandey  ·  Thotagamuwage Sudesh Nimesha  ·  Jaskamal  ·  Zohaib Jawaid  ·  Xing (Jacky) Liao", { x: 0.6, y: 3.2, w: 8.8, h: 0.4, fontSize: 13, color: "FFFFFF", margin: 0 });
  s.addText("Group 2  ·  COMP 8790 Topics in Applied AI  ·  Phase II", { x: 0.6, y: 4.6, w: 8.8, h: 0.35, fontSize: 12, bold: true, color: TEAL, margin: 0 });
}

// 2 Phase I recap
{
  const s = slide("Phase I: what we found", "Recap only. Phase I asked if posting time helps classify mental-health posts. It did not.");
  table(s, [
    [hdr("Question"), hdr("Answer")],
    ["Does posting time help the classifier?", "No. At most +0.005 macro F1. The anchor paper's +0.015 did not reproduce."],
    ["How much is lost on later posts?", "Nothing measurable (-0.001)."],
    ["What matters most?", "The text model. MentalRoBERTa 0.68, TF-IDF 0.64, BiLSTM 0.61 macro F1."],
  ], { colW: [3.3, 5.7], fontSize: 14 });
  s.addText("But we did not explain why timing failed. That became the start of Phase II.", { x: 0.5, y: 3.9, w: 9, h: 0.5, fontSize: 16, bold: true, color: ORANGE, margin: 0 });
}

// 3 Limitations
{
  const s = slide("Why timing failed: limits of Phase I", "From Jacky's explainability report. These limits shaped the Phase II design.");
  table(s, [
    [hdr("Limit"), hdr("What it means")],
    ["Wrong question", "We predicted the subreddit, not how a person feels. Time alone scored 0.15, the same as guessing."],
    ["UTC clock", "2 a.m. UTC is evening in New York. Hour mixed day and night across time zones."],
    ["Collection artefact", "Some classes only start in Nov 2021, so month leaked the label."],
    ["No authors", "We could not compare a person with themselves."],
    ["Models ignore time", "Time drives under 3% of decisions; shuffling it changes under 1% of predictions."],
  ], { colW: [2.4, 6.6], fontSize: 13 });
}

// 4 Phase II research
{
  const s = slide("Phase II: testing timing the right way", "Low et al. data with authors. Each person compared with their own usual hours.");
  bullets(s, [
    "Measured distress (stress, negative words) instead of the subreddit",
    "Used each person's local time, estimated from their sleep gap",
    "Late nights: posts from midnight to 5 a.m. are about 6% more negative. Invisible in UTC",
    "Payday, weekends: no effect. COVID: not robust",
    "Reddit models on Twitter: AUC about 0.5, they do not transfer",
  ], { w: 4.6, fontSize: 14 });
  s.addImage({ path: path.join(IMG, "night_local_hour.png"), x: 5.2, y: 1.4, w: 4.4, h: 4.4 * 612 / 1350 });
  s.addText("The effect is real but too small to help a classifier. So the tool reads only the words.", { x: 0.5, y: 4.55, w: 9, h: 0.5, fontSize: 15, bold: true, color: ORANGE, margin: 0 });
}

// 5 The problem and the solution
{
  const s = slide("The problem and what Gentle Flag does");
  bullets(s, [
    "Support subreddits get hundreds of posts a day and a few volunteer moderators",
    "A post from someone in crisis can sit unseen for hours",
    "Gentle Flag reads every post and comment and moves the ones that may need help to the top",
    "It shows the words behind every flag, so the moderator can check it",
    "One click opens a kind message with crisis resources, which the moderator edits and sends",
    "It never removes, bans or replies on its own. A person makes every decision",
  ]);
}

// 6 AI component
{
  const s = slide("The AI inside", "None of this calls an outside AI API. All three models were trained by us.");
  table(s, [
    [hdr("Model"), hdr("Trained on"), hdr("Output")],
    ["Community model (Phase I Method A)", "TF-IDF + logistic regression, 6 mental-health subreddits", "Which community a post resembles"],
    ["Stress model", "Dreaddit, posts labelled by people", "Low, medium or high stress"],
    ["Crisis-language model", "r/SuicideWatch vs 12 other communities, split by author", "May need attention"],
    [{ text: "MentalRoBERTa (optional, on the laptop)", options: { italic: true } }, "Same MentalRoBERTa as Phase I + the same data", "Second opinion for all three"],
  ], { colW: [2.8, 3.8, 2.4], fontSize: 12 });
  bullets(s, [
    "Default models are TF-IDF + logistic regression: run in the browser, no GPU, show the words behind each score",
    "MentalRoBERTa runs only on the laptop (500 MB, needs a GPU), so TF-IDF is the default everywhere else",
    "No time features, because Phase II showed they do not help",
  ], { y: 3.55, h: 1.7, fontSize: 13 });
}

// 7 Architecture
{
  const s = slide("System architecture", "Same scorer in Python (server) and JavaScript (browser and extension). Checked to give the same numbers.");
  box(s, 0.4, 1.3, 1.9, 1.1, "Input\npasted post, several posts, Reddit thread (.json), tweet link", SLATE, "FFFFFF", 10);
  box(s, 2.75, 1.3, 1.6, 1.1, "Clean\nremove links, hide usernames, split posts", SLATE, "FFFFFF", 10);
  box(s, 4.8, 1.0, 1.9, 0.5, "Community model", TEAL, "FFFFFF", 11);
  box(s, 4.8, 1.6, 1.9, 0.5, "Stress model", TEAL, "FFFFFF", 11);
  box(s, 4.8, 2.2, 1.9, 0.5, "Crisis model + keywords", TEAL, "FFFFFF", 11);
  box(s, 7.15, 1.3, 2.3, 1.1, "Ranked queue\nflag, stress, community, words behind each score", ORANGE, "FFFFFF", 10);
  arrow(s, 2.3, 1.85, 2.75, 1.85); arrow(s, 4.35, 1.85, 4.8, 1.25); arrow(s, 4.35, 1.85, 4.8, 1.85); arrow(s, 4.35, 1.85, 4.8, 2.45);
  arrow(s, 6.7, 1.25, 7.15, 1.85); arrow(s, 6.7, 1.85, 7.15, 1.85); arrow(s, 6.7, 2.45, 7.15, 1.85);
  box(s, 7.15, 2.9, 2.3, 0.8, "Moderator reads and decides", NAVY, "FFFFFF", 11);
  arrow(s, 8.3, 2.4, 8.3, 2.9);
  table(s, [
    [hdr("Part"), hdr("Built with")],
    ["Website", "React (Vite), runs the models in the browser"],
    ["Server", "Python FastAPI: reads Reddit threads and tweets, scores them"],
    ["Browser extension", "Same notes directly on Reddit pages"],
  ], { x: 0.4, y: 3.15, w: 6.4, colW: [1.9, 4.5], fontSize: 12 });
}

// 8 Demo
{
  const s = slide("Live demo", "Live: gentle-flag.vercel.app. Local: python backend/server.py, open localhost:8000. Backup: demo/Gentle_Flag_demo.mp4");
  s.addImage({ path: path.join(IMG, "app_results.jpg"), x: 0.5, y: 1.1, w: 3.9 * 800 / 870, h: 3.9 });
  s.addImage({ path: path.join(IMG, "app_modqueue.jpg"), x: 4.3, y: 1.1, w: 3.9 * 800 / 870, h: 3.9 });
  s.addText([
    { text: "1. Paste a thread", options: { breakLine: true } },
    { text: "2. Models score every post", options: { breakLine: true } },
    { text: "3. Flagged posts go first, with the reasons", options: { breakLine: true } },
    { text: "4. Moderator view: sorted queue", options: { breakLine: true } },
    { text: "5. Switch to MentalRoBERTa (laptop)", options: { breakLine: true } },
    { text: "gentle-flag.vercel.app", options: { bold: true, color: TEAL } },
  ], { x: 8.0, y: 1.2, w: 1.8, h: 3.5, fontSize: 12, color: NAVY, valign: "top", paraSpaceAfter: 10, margin: 0 });
}

// 9 Evaluation
{
  const s = slide("Does it work? Baseline and ablation", "5,988 posts from authors the crisis model never saw. About half are SuicideWatch posts. Script: phase2/eval_system.py");
  table(s, [
    [hdr("Flag rule"), hdr("Recall"), hdr("Precision"), hdr("F1"), hdr("False alarms")],
    ["Keyword list only (baseline)", "0.52", "0.88", "0.65", "7.5%"],
    ["Stress model only", "0.36", "0.67", "0.47", "18.0%"],
    ["Crisis model only", "0.86", "0.90", "0.88", "9.2%"],
    [{ text: "Keywords + crisis model (ours)", options: { bold: true } }, { text: "0.90", options: { bold: true } }, "0.87", { text: "0.88", options: { bold: true } }, "13.3%"],
    [{ text: "MentalRoBERTa crisis*", options: { italic: true } }, "0.79", "0.89", "0.84", "-"],
  ], { colW: [3.6, 1.3, 1.3, 1.3, 1.5], fontSize: 12 });
  s.addText("* Model only, 2,000 of the same test posts. Close to ours on crisis and better at stress (0.80 vs 0.75), but it only runs on the laptop.", { x: 0.5, y: 3.15, w: 9, h: 0.3, fontSize: 10, italic: true, color: GREY, margin: 0 });
  bullets(s, [
    "The crisis model finds 34 more crisis posts out of every 100 than keywords alone",
    "Adding keywords catches a few more (0.86 to 0.90) but adds false alarms: a trade-off we chose because missing a crisis is worse",
    "Stress is not the same as crisis, so stress alone is a poor flag",
  ], { y: 3.55, h: 1.7, fontSize: 13 });
}

// 10 Failures and responsible AI
{
  const s = slide("Where it fails, and the risks");
  s.addText("Fails on", { x: 0.5, y: 1.1, w: 4.3, h: 0.4, fontSize: 16, bold: true, color: ORANGE, margin: 0 });
  bullets(s, [
    "Kind replies (\"please talk to someone tonight\") and worried friends use crisis words",
    "Quiet posts with no crisis words are missed (about 1 in 10)",
    "Jokes with dark words",
    "Tweets: short and different words",
  ], { y: 1.55, w: 4.3, h: 3.2, fontSize: 14 });
  s.addText("Risks and what we did", { x: 5.2, y: 1.1, w: 4.3, h: 0.4, fontSize: 16, bold: true, color: TEAL, margin: 0 });
  bullets(s, [
    "Not a diagnosis: labels come from subreddits",
    "Privacy: runs on the moderator's device, hides usernames, stores nothing",
    "Transparency: every flag shows its words",
    "Misuse: no automatic actions; a person always decides",
    "Real queues have fewer crisis posts, so more of the flags would be false alarms",
  ], { x: 5.2, y: 1.55, w: 4.3, h: 3.4, fontSize: 14 });
}

// 11 Cost and next steps
{
  const s = slide("Cost, limits and next steps");
  table(s, [
    [hdr("Resource"), hdr("Gentle Flag")],
    ["Speed", "0.84 ms per post, one CPU core"],
    ["Model size", "2 MB in total (three JSON files)"],
    ["Training", "Minutes on a laptop; no GPU (Phase I's MentalRoBERTa needed a Colab GPU)"],
    ["Running cost", "None. No API calls"],
    ["MentalRoBERTa (optional)", "500 MB on the laptop, loads in about 13 s, runs on the Apple GPU; not on the website"],
  ], { colW: [2.0, 7.0], fontSize: 12 });
  bullets(s, [
    "Next: fine-tune MentalRoBERTa on a GPU (best in Phase I) and use it as the laptop model",
    "Next: tweets labelled one by one, and a pilot with volunteer moderators",
  ], { y: 3.75, h: 1.4, fontSize: 13 });
}

// 12 Questions
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Thank you. Questions?", { x: 0.6, y: 1.8, w: 8.8, h: 0.8, fontFace: "Cambria", fontSize: 36, bold: true, color: "FFFFFF", margin: 0 });
  s.addText("Try it: gentle-flag.vercel.app   ·   Code: github.com/Abhinavxox/reddit-mental-health-timing (phase2/)", { x: 0.6, y: 2.8, w: 8.8, h: 0.4, fontSize: 14, color: "CBD5E1", margin: 0 });
  s.addText("In crisis? Call or text 988 (Canada and US)", { x: 0.6, y: 4.6, w: 8.8, h: 0.35, fontSize: 12, bold: true, color: TEAL, margin: 0 });
}

// Who presents each slide (shown in speaker notes)
const WHO = ["Zohaib", "Jacky", "Jacky", "Sudesh", "Abhinav", "Abhinav", "Abhinav", "Abhinav", "Sudesh", "Jaskamal", "Zohaib", "Zohaib"];
pres.slides.forEach((s, i) => s.addNotes("Presenter: " + WHO[i] + ". Lines in demo_script.pdf."));

pres.writeFile({ fileName: path.join(__dirname, "Phase2_Gentle_Flag.pptx") }).then(f => console.log("wrote", f));
