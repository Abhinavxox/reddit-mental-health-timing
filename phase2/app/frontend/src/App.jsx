import React, { useEffect, useMemo, useState } from "react";
import { loadModels, itemsFrom, summarize, score } from "./scorer.js";

const pct = (x) => Math.round(x * 100) + "%";
const EXAMPLES = [
  { label: "Crisis post", text: "I haven't slept properly in days. Everyone would be better off without me and I keep thinking about how to end it." },
  { label: "Exam stress", text: "My heart races before every exam and I feel like I can't breathe. How do you all calm down?" },
  { label: "Medication question", text: "My doctor raised my lamictal dose after a manic week and now I can't sleep at all. Is this normal?" },
  { label: "A small thread", text: "I can't do this anymore. I wrote a note and I think tonight I end it.\n\nYou matter. Please talk to someone tonight, you are not alone.\n\nHad a great leg day at the gym, new personal best on squats.\n\nMy fp ignored me today and I feel empty again." },
];

/* ---------- small pieces ---------- */
function Bar({ label, value, tone }) {
  return (
    <div className="bar">
      <span className="bar-label">{label}</span>
      <div className="track"><div className={"fill " + (tone || "")} style={{ width: pct(value) }} /></div>
      <span className="num">{pct(value)}</span>
    </div>
  );
}
const Chip = ({ tone, children }) => <span className={"chip " + (tone || "")}>{children}</span>;

function PostCard({ it, actions }) {
  const [open, setOpen] = useState(false);
  const long = it.text.length > 260;
  return (
    <article className={"card post" + (it.attention ? " attn" : "")}>
      <div className="post-head">
        <span className="kind">{it.kind}</span>
        {it.attention && <Chip tone="warn">May need attention</Chip>}
        <Chip tone={it.stress_level === "high" ? "amber" : ""}>Stress {it.stress_level}</Chip>
        <Chip>{it.community ? `Like ${it.community} posts` : "No clear community match"}</Chip>
      </div>
      <p className="post-text">{open || !long ? it.text : it.text.slice(0, 260) + "…"}</p>
      {long && <button className="link" onClick={() => setOpen(!open)}>{open ? "Show less" : "Show more"}</button>}
      <p className="why">
        {it.attention
          ? <>Why: crisis-like language ({pct(it.crisis)}){it.crisis_phrases.length > 0 && <> including “{it.crisis_phrases.join("”, “")}”</>} · cues: {it.crisis_words.join(", ")}</>
          : <>Why: {it.community_words.join(", ") || "no strong words"}</>}
      </p>
      {actions}
    </article>
  );
}

/* ---------- Check view ---------- */
function Check({ ready }) {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState(EXAMPLES[0].text);
  const [url, setUrl] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [onlyFlagged, setOnlyFlagged] = useState(false);

  async function run(e) {
    e && e.preventDefault();
    setErr(""); setBusy(true);
    try {
      if (mode === "text") {
        if (!text.trim()) throw new Error("Type or paste a post first.");
        const { source, items } = itemsFrom(text);
        setRes({ source, ...summarize(items) });
      } else {
        const r = await fetch("/api/analyze_url", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) }).catch(() => null);
        if (!r) throw new Error("Links need the Gentle Flag server running (python phase2/app/backend/server.py). Pasting text works without it.");
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.detail || "Could not read that link.");
        setRes({ source: j.source, ...summarize(j.items.map((i) => ({ kind: i.kind, text: i.text }))) });
      }
    } catch (x) { setErr(x.message); setRes(null); }
    setBusy(false);
  }

  const shown = res ? res.items.filter((i) => !onlyFlagged || i.attention) : [];
  const single = res && res.total === 1 ? res.items[0] : null;

  return (
    <>
      <form className="card composer" onSubmit={run}>
        <div className="seg" role="tablist" aria-label="Input type">
          <button type="button" role="tab" aria-selected={mode === "text"} className={mode === "text" ? "on" : ""} onClick={() => setMode("text")}>Paste text</button>
          <button type="button" role="tab" aria-selected={mode === "url"} className={mode === "url" ? "on" : ""} onClick={() => setMode("url")}>Link</button>
        </div>
        {mode === "text" ? (
          <>
            <textarea id="text" aria-label="Post text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a post. Separate several posts with a blank line." />
            <div className="examples">
              <span className="muted">Try:</span>
              {EXAMPLES.map((ex) => <button type="button" key={ex.label} className="ghost" onClick={() => { setText(ex.text); setRes(null); }}>{ex.label}</button>)}
            </div>
            <p className="hint">Whole Reddit thread: open it in your browser, add <code>.json</code> to the end of the address, copy the page and paste it here.</p>
          </>
        ) : (
          <>
            <input id="url" aria-label="Link" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://x.com/…/status/…" />
            <p className="hint">A single tweet link. Reddit threads: use the .json paste in Paste text, or the browser extension.</p>
          </>
        )}
        <button className="primary" disabled={!ready || busy}>{!ready ? "Loading models…" : busy ? "Checking…" : "Check"}</button>
        {err && <p className="error" role="alert">{err}</p>}
      </form>

      {res && (
        <section className="results">
          <div className="stats">
            <div className="stat"><b>{res.total}</b><span>checked · {res.source}</span></div>
            <div className={"stat" + (res.attention ? " warn" : "")}><b>{res.attention}</b><span>may need attention</span></div>
            <div className="stat"><b>{res.stress.high + res.stress.medium}</b><span>medium or high stress</span></div>
          </div>
          {res.attention > 0 && <div className="banner">A person should read the flagged {res.attention === 1 ? "post" : "posts"}. Anyone in crisis in Canada or the US can call or text <b>988</b>.</div>}

          {single ? (
            <div className="card">
              <h3>Scores</h3>
              {Object.entries(single.probs).map(([l, p]) => <Bar key={l} label={l} value={p} />)}
              <div className="divider" />
              <Bar label="stress" value={single.stress} tone="amber" />
              <Bar label="crisis-like" value={single.crisis} tone={single.attention ? "warn" : ""} />
            </div>
          ) : (
            <div className="card">
              <h3>What the posts look like</h3>
              {Object.entries(res.communities).map(([l, n]) => <Bar key={l} label={l} value={n / res.total} />)}
            </div>
          )}

          {!single && <label className="toggle"><input type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} /> Only show posts that may need attention</label>}
          <div className="list">{shown.map((it, k) => <PostCard key={k} it={it} />)}</div>
        </section>
      )}
    </>
  );
}

/* ---------- Moderator queue (mockup) ---------- */
const QUEUE = [
  ["2 min ago", "Can't sleep again", "It's 4am and I keep thinking everyone would be better off without me. I don't know how much longer I can do this."],
  ["9 min ago", "Is this normal?", "My doctor raised my lamictal dose after a manic week and now I can't sleep. Should I call them?"],
  ["15 min ago", "Small win", "I went outside for a walk today for the first time in two weeks. Felt good to see the sun."],
  ["22 min ago", "Exams", "My heart races before every exam and I feel like I can't breathe. Any tips that actually work?"],
  ["31 min ago", "Tired", "I'm so tired of feeling empty. I cut myself again last night and I hate that I did."],
  ["40 min ago", "Voices", "I keep hearing voices at night and I'm scared to tell my psychiatrist."],
];
const TEMPLATE = "Hi, a moderator here. Your post was read by a real person and we're glad you shared it. If you're thinking about ending your life, please call or text 988 (Canada and US) to talk to someone right now. You can also reply here or message the mod team anytime.";

function Queue({ ready }) {
  const [state, setState] = useState({});
  const [compose, setCompose] = useState(null);
  const items = useMemo(() => ready
    ? QUEUE.map(([time, title, body], i) => ({ id: i, time, title, ...score(title + " " + body), text: body, kind: "post" }))
        .sort((a, b) => (b.attention - a.attention) || (b.crisis - a.crisis) || (b.stress - a.stress))
    : [], [ready]);
  const open = items.filter((i) => !state[i.id]);
  const flagged = items.filter((i) => i.attention);
  const set = (id, v) => setState((s) => ({ ...s, [id]: v }));

  return (
    <div className="queue-layout">
      <section>
        <div className="mock-note">Mockup with invented posts in an example community. Scores are live from our models.</div>
        <div className="queue-head">
          <h2>r/SupportCircle · mod queue</h2>
          <span className="muted">{open.length} to review · sorted by who may need help first</span>
        </div>
        <div className="list">
          {items.map((it) => (
            <PostCard key={it.id} it={{ ...it, kind: `${it.time} · ${it.title}` }} actions={
              state[it.id]
                ? <p className="done">✓ {state[it.id]}</p>
                : <div className="actions">
                    {it.attention && <button className="primary small" onClick={() => setCompose(it.id)}>Send support message</button>}
                    <button className="ghost" onClick={() => set(it.id, "Reviewed, no action needed")}>Mark reviewed</button>
                    {it.attention && <button className="ghost" onClick={() => set(it.id, "Escalated to the mod team")}>Escalate</button>}
                  </div>
            } />
          ))}
        </div>
      </section>
      <aside className="side">
        <div className="card">
          <h3>This hour</h3>
          <div className="mini"><b>{items.length}</b> new posts</div>
          <div className="mini warn"><b>{flagged.length}</b> may need attention</div>
          <div className="mini"><b>{items.filter((i) => i.stress_level !== "low").length}</b> medium or high stress</div>
        </div>
        <div className="card">
          <h3>How a mod team uses it</h3>
          <ol className="steps">
            <li>Posts that may need help rise to the top, so nobody waits hours.</li>
            <li>The mod reads the post and the words that triggered the flag.</li>
            <li>One click opens a kind message with crisis resources, edited by the mod before sending.</li>
            <li>Nothing happens on its own: no removals, bans or automatic replies.</li>
          </ol>
        </div>
      </aside>
      {compose !== null && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="msg-title">
          <div className="card modal-card">
            <h3 id="msg-title">Support message (edit before sending)</h3>
            <textarea defaultValue={TEMPLATE} />
            <p className="hint">In a real deployment the mod sends this from their own account. This mockup sends nothing.</p>
            <div className="actions">
              <button className="primary small" onClick={() => { set(compose, "Support message sent by a moderator (mockup)"); setCompose(null); }}>Mark as sent</button>
              <button className="ghost" onClick={() => setCompose(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- About view ---------- */
function About() {
  return (
    <div className="about">
      <div className="card">
        <h3>How it works</h3>
        <ol className="steps">
          <li><b>Community.</b> Which of six mental-health communities a post resembles, and the words that decided it.</li>
          <li><b>Stress.</b> A model trained on Reddit posts that people labelled stressed or not stressed (Dreaddit).</li>
          <li><b>Crisis-like language.</b> A model that recognises r/SuicideWatch-style posts. On people it never saw, it catches 80% of them and 93% of its flags are right.</li>
        </ol>
        <p className="muted">All three run on your own device. Usernames are never shown or stored.</p>
      </div>
      <div className="card">
        <h3>What our research found</h3>
        <p>We tested whether <i>when</i> someone posts (time of day, end of month, COVID lockdown) changes how distressed they sound. Everyday timing showed no effect; lockdown widened the gap between mental-health communities and others. So the tool reads only the words, not the time.</p>
      </div>
      <div className="card">
        <h3>Limits</h3>
        <ul className="steps">
          <li>Not a diagnosis. Labels come from which community a post was in.</li>
          <li>Misses about 1 in 5 crisis-style posts, and can flag quotes, jokes or kind replies.</li>
          <li>A person always decides what to do.</li>
        </ul>
      </div>
      <div className="card">
        <h3>Next steps</h3>
        <ol className="steps">
          <li>Pilot with volunteer moderators of a support community and ask what helps.</li>
          <li>Package it as a Reddit mod tool through Reddit's developer platform, so it runs inside the mod queue.</li>
          <li>Train the crisis model on expert-rated posts, and test it on other platforms.</li>
        </ol>
      </div>
    </div>
  );
}

/* ---------- App shell ---------- */
export default function App() {
  const [view, setView] = useState("check");
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  useEffect(() => { loadModels().then(() => setReady(true)).catch(() => setLoadErr("Could not load the models. Refresh the page.")); }, []);
  const views = [["check", "Check posts"], ["queue", "Moderator view"], ["about", "How it works"]];
  return (
    <div className="shell">
      <header className="top">
        <div className="brand"><span className="dot" aria-hidden="true" /> Gentle Flag</div>
        <nav aria-label="Main">{views.map(([k, l]) => <button key={k} className={view === k ? "on" : ""} onClick={() => { setView(k); window.scrollTo(0, 0); }}>{l}</button>)}</nav>
      </header>
      <main className="main">
        {view === "check" && (
          <div className="hero">
            <h1>Notice who may need help, sooner.</h1>
            <p className="lede">Paste a post or a whole thread. Gentle Flag points out posts that may need a person's attention, and shows why.</p>
          </div>
        )}
        {loadErr && <p className="error">{loadErr}</p>}
        {view === "check" && <Check ready={ready} />}
        {view === "queue" && <Queue ready={ready} />}
        {view === "about" && <About />}
      </main>
      <footer className="foot">Research prototype · COMP 8790 Group 2 · Not a diagnosis · In crisis? Call or text 988 (Canada and US)</footer>
    </div>
  );
}
