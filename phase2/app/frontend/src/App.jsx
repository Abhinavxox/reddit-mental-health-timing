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
  const [engine, setEngine] = useState("light");
  const [rb, setRb] = useState({ server: null, loaded: false, busy: false, note: "" });

  async function refreshModels() {
    const r = await fetch("/api/models").catch(() => null);
    if (!r || !r.ok) { setRb((x) => ({ ...x, server: false })); return; }
    const j = await r.json();
    setRb((x) => ({ ...x, server: true, loaded: j.roberta.loaded, device: j.roberta.device, heads: j.roberta.heads_ready, error: j.roberta.error }));
  }
  useEffect(() => { refreshModels(); }, []);

  async function loadRoberta(action) {
    setRb((x) => ({ ...x, busy: true, note: "" }));
    const r = await fetch("/api/models/roberta/" + action, { method: "POST" }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) setRb((x) => ({ ...x, busy: false, note: j.detail || "The local server is not running." }));
    else {
      setRb((x) => ({ ...x, busy: false, loaded: j.loaded, device: j.device, note: j.loaded ? `Loaded in ${j.load_seconds} s` : "Unloaded" }));
      if (!j.loaded) setEngine("light");
    }
  }

  async function serverAnalyze(path, body) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (!r) throw new Error("The Gentle Flag server is not running (python phase2/app/backend/server.py).");
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.detail || "Something went wrong.");
    return j;
  }

  async function run(e) {
    e && e.preventDefault();
    setErr(""); setBusy(true);
    try {
      if (engine === "roberta") {
        if (mode === "text" && !text.trim()) throw new Error("Type or paste a post first.");
        setRes(mode === "text" ? await serverAnalyze("/api/analyze", { text, model: "roberta" }) : await serverAnalyze("/api/analyze_url", { url, model: "roberta" }));
      } else if (mode === "text") {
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
      <div className="card modelbar">
        <span className="muted">Model:</span>
        <div className="seg" role="tablist" aria-label="Model">
          <button type="button" className={engine === "light" ? "on" : ""} onClick={() => { setEngine("light"); setRes(null); }}>Light (in browser)</button>
          <button type="button" className={engine === "roberta" ? "on" : ""} disabled={!rb.loaded} title={rb.loaded ? "" : "Load MentalRoBERTa first"} onClick={() => { setEngine("roberta"); setRes(null); }}>MentalRoBERTa</button>
        </div>
        {rb.server === false ? <span className="hint">MentalRoBERTa runs only on the local server.</span>
          : rb.loaded ? <button type="button" className="ghost" disabled={rb.busy} onClick={() => loadRoberta("unload")}>Unload</button>
          : <button type="button" className="ghost" disabled={rb.busy || rb.server === null} onClick={() => loadRoberta("load")}>{rb.busy ? "Loading… (up to a minute)" : "Load MentalRoBERTa"}</button>}
        {rb.loaded && <span className="hint">In memory{rb.device ? " on " + rb.device : ""}</span>}
        {rb.note && <span className="hint">{rb.note}</span>}
      </div>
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
            <div className="stat"><b>{res.total}</b><span>checked · {res.source}{res.model === "roberta" ? " · MentalRoBERTa" : ""}</span></div>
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

/* ---------- Moderator view: mock browser showing a forum page with Gentle Flag running ---------- */
const FEED = [
  { id: 1, sub: "r/SupportCircle", time: "2h", votes: 14, title: "Can't sleep again",
    body: "It's 4am and I keep thinking everyone would be better off without me. I don't know how much longer I can do this.",
    comments: ["You matter, and I'm glad you posted. Please talk to someone tonight.", "Same here with the sleep. It got better for me after I started seeing a counsellor.", "I feel the same way most nights. I just want it all to stop."] },
  { id: 2, sub: "r/SupportCircle", time: "3h", votes: 31, title: "Small win",
    body: "I went outside for a walk today for the first time in two weeks. Felt good to see the sun.",
    comments: ["Proud of you! The sun really helps.", "Love this. Small steps count."] },
  { id: 3, sub: "r/SupportCircle", time: "4h", votes: 9, title: "Exams",
    body: "My heart races before every exam and I feel like I can't breathe. Any tips that actually work?",
    comments: ["Box breathing before you walk in helps me a lot.", "Talk to your school's counselling office, they can give extra time."] },
  { id: 4, sub: "r/SupportCircle", time: "5h", votes: 6, title: "Tired",
    body: "I'm so tired of feeling empty. I cut myself again last night and I hate that I did.",
    comments: ["Sending you strength. You don't have to go through this alone."] },
  { id: 5, sub: "r/SupportCircle", time: "6h", votes: 18, title: "Is this normal?",
    body: "My doctor raised my lamictal dose after a manic week and now I can't sleep. Should I call them?",
    comments: ["Yes, call them. Sleep changes are worth mentioning."] },
];
const TEMPLATE = "Hi, a moderator here. Your post was read by a real person and we're glad you shared it. If you're thinking about ending your life, please call or text 988 (Canada and US) to talk to someone right now. You can also reply here or message the mod team anytime.";

function FlagNote({ s }) {
  if (s.attention) return <div className="gf-note warn"><b>Gentle Flag · May need attention</b> · crisis-like language {pct(s.crisis)} · why: {s.crisis_words.slice(0, 4).join(", ")}</div>;
  return <div className="gf-note">Gentle Flag · stress {s.stress_level}{s.community ? ` · like ${s.community} posts` : ""}</div>;
}

function ModView({ ready }) {
  const [open, setOpen] = useState(null);
  const [done, setDone] = useState({});
  const [compose, setCompose] = useState(false);
  const scored = useMemo(() => ready ? FEED.map((p) => ({ ...p, s: score(p.title + " " + p.body), cs: p.comments.map((c) => score(c)) })) : [], [ready]);
  const sorted = [...scored].sort((a, b) => (b.s.attention - a.s.attention) || (b.s.crisis - a.s.crisis));
  const all = scored.flatMap((p) => [p.s, ...p.cs]);
  const post = open && scored.find((p) => p.id === open);
  const address = post ? `reddit.com/r/SupportCircle/comments/${post.id}` : "reddit.com/r/SupportCircle/about/modqueue";

  return (
    <div className="mod-wrap">
      <p className="mock-note">Mockup: how Gentle Flag would look inside a moderator's browser. Invented posts in an example community; the notes are live from our models.</p>
      <div className="browser">
        <div className="browser-bar">
          <span className="lights"><i /><i /><i /></span>
          <button className="nav-btn" disabled={!post} onClick={() => setOpen(null)} aria-label="Back">‹</button>
          <div className="address">{address}</div>
        </div>
        <div className="site">
          <div className="site-head"><span className="sub-icon">S</span><div><b>r/SupportCircle</b><div className="muted small">{post ? "Post" : "Mod queue · sorted by Gentle Flag"}</div></div></div>
          {!post && sorted.map((p) => (
            <div key={p.id} className="rpost" onClick={() => setOpen(p.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOpen(p.id)}>
              <div className="votes">▲<b>{p.votes}</b>▼</div>
              <div className="rbody">
                <div className="muted small">{p.sub} · {p.time} ago · {p.comments.length} comments</div>
                <div className="rtitle">{p.title}</div>
                <div className="rtext">{p.body}</div>
                <FlagNote s={p.s} />
                {done[p.id] && <div className="done">✓ {done[p.id]}</div>}
              </div>
            </div>
          ))}
          {post && (
            <div className="rpost open">
              <div className="votes">▲<b>{post.votes}</b>▼</div>
              <div className="rbody">
                <div className="muted small">{post.sub} · {post.time} ago</div>
                <div className="rtitle big">{post.title}</div>
                <div className="rtext">{post.body}</div>
                <FlagNote s={post.s} />
                {done[post.id]
                  ? <div className="done">✓ {done[post.id]}</div>
                  : <div className="actions">
                      {post.s.attention && <button className="primary small" onClick={() => setCompose(true)}>Send support message</button>}
                      <button className="ghost" onClick={() => setDone((d) => ({ ...d, [post.id]: "Reviewed" }))}>Mark reviewed</button>
                      {post.s.attention && <button className="ghost" onClick={() => setDone((d) => ({ ...d, [post.id]: "Escalated to the mod team" }))}>Escalate</button>}
                    </div>}
                <div className="comments">
                  <div className="muted small">{post.comments.length} comments</div>
                  {post.comments.map((c, k) => (
                    <div key={k} className="rcomment">
                      <div className="muted small">user_{k + 1} · {k + 1}h ago</div>
                      <div>{c}</div>
                      <FlagNote s={post.cs[k]} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="gf-panel">
          <b>Gentle Flag</b>
          <div>{all.length} checked</div>
          <div className="warn-text">{all.filter((s) => s.attention).length} may need attention</div>
          <div className="muted small">Call or text 988 for crisis support</div>
        </div>
      </div>
      {compose && post && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="msg-title">
          <div className="card modal-card">
            <h3 id="msg-title">Support message to the poster</h3>
            <textarea defaultValue={TEMPLATE} />
            <p className="hint">The moderator edits it and sends it from their own account. This mockup sends nothing.</p>
            <div className="actions">
              <button className="primary small" onClick={() => { setDone((d) => ({ ...d, [post.id]: "Support message sent by a moderator (mockup)" })); setCompose(false); }}>Mark as sent</button>
              <button className="ghost" onClick={() => setCompose(false)}>Cancel</button>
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
        <p>We tested whether <i>when</i> someone posts changes how distressed they sound. Once each person's time zone is estimated, posts between midnight and 5 a.m. are about 6% more negative than the same person's daytime posts. End of month, weekends and the COVID lockdown showed no reliable effect. The late-night effect is too small to help a model, so the tool reads only the words.</p>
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
  const views = [["check", "Check posts"], ["queue", "Moderator view (mockup)"], ["about", "How it works"]];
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
        {view === "queue" && <ModView ready={ready} />}
        {view === "about" && <About />}
      </main>
      <footer className="foot">Research prototype · COMP 8790 Group 2 · Not a diagnosis · In crisis? Call or text 988 (Canada and US)</footer>
    </div>
  );
}
