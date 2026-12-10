import React, { useState } from "react";

const EXAMPLE = "I haven't slept properly in days. Everyone would be better off without me and I keep thinking about how to end it.";
const pct = (x) => Math.round(x * 100) + "%";

async function post(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.detail || "Something went wrong. Is the server running?");
  return j;
}

function Bar({ label, value, tone }) {
  return (
    <div className="bar">
      <span>{label}</span>
      <div className="track"><div className={"fill " + (tone || "")} style={{ width: pct(value) }} /></div>
      <span className="num">{pct(value)}</span>
    </div>
  );
}

function Item({ it }) {
  const [open, setOpen] = useState(false);
  const long = it.text.length > 280;
  return (
    <article className={"item" + (it.attention ? " attn" : "")}>
      <div className="meta">
        <span className="kind">{it.kind}</span>
        {it.attention && <span className="pill warn">May need attention</span>}
        <span className="pill">stress: {it.stress_level}</span>
        <span className="pill">{it.community ? `resembles ${it.community} (${pct(it.community_prob)})` : "no clear community match"}</span>
      </div>
      <p className="text">{open || !long ? it.text : it.text.slice(0, 280) + "…"}</p>
      {long && <button className="link" onClick={() => setOpen(!open)}>{open ? "Show less" : "Show all"}</button>}
      <div className="why">
        {it.attention
          ? <>Crisis-like language {pct(it.crisis)}{it.crisis_phrases.length > 0 && <> · phrases: <b>{it.crisis_phrases.join(", ")}</b></>} · cues: {it.crisis_words.join(", ") || "none"}</>
          : <>Cues: {it.community_words.join(", ") || "no strong words"}</>}
      </div>
    </article>
  );
}

export default function App() {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState(EXAMPLE);
  const [url, setUrl] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [onlyFlagged, setOnlyFlagged] = useState(false);

  async function run(e) {
    e.preventDefault();
    setBusy(true); setErr("");
    try { setRes(mode === "text" ? await post("/api/analyze", { text }) : await post("/api/analyze_url", { url })); }
    catch (x) { setErr(x.message); setRes(null); }
    finally { setBusy(false); }
  }

  const items = res ? res.items.filter((i) => !onlyFlagged || i.attention) : [];
  const single = res && res.total === 1 ? res.items[0] : null;

  return (
    <div className="wrap">
      <header>
        <h1>Gentle Flag</h1>
        <p className="lede">Helps moderators and peer supporters notice posts that may need a person's attention, and shows why. Paste a post, or a Reddit thread or tweet link, and every post and comment is checked.</p>
      </header>

      <form className="panel" onSubmit={run}>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "text"} className={mode === "text" ? "on" : ""} onClick={() => setMode("text")}>Paste text</button>
          <button type="button" role="tab" aria-selected={mode === "url"} className={mode === "url" ? "on" : ""} onClick={() => setMode("url")}>Reddit or Twitter link</button>
        </div>
        {mode === "text" ? (
          <>
            <label htmlFor="text" className="note">One post, several posts separated by a blank line, or a whole Reddit thread: open it in your browser, add <code>.json</code> to the end of the address, copy the page and paste it here.</label>
            <textarea id="text" value={text} onChange={(e) => setText(e.target.value)} />
          </>
        ) : (
          <>
            <label htmlFor="url" className="note">A single tweet link. Reddit links need an API key; without one, use the .json paste in the other tab.</label>
            <input id="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.reddit.com/r/Anxiety/comments/… or https://x.com/…/status/…" />
          </>
        )}
        <button className="primary" disabled={busy}>{busy ? "Checking…" : "Check"}</button>
        {err && <p className="error" role="alert">{err}</p>}
      </form>

      {res && (
        <section className="results">
          <p className="note">Source: {res.source}</p>
          <div className="stats">
            <div className="stat"><b>{res.total}</b><span>checked</span></div>
            <div className={"stat" + (res.attention ? " warn" : "")}><b>{res.attention}</b><span>may need attention</span></div>
            <div className="stat"><b>{res.stress.high}</b><span>high stress</span></div>
            <div className="stat"><b>{res.stress.medium}</b><span>medium stress</span></div>
          </div>

          {res.attention > 0 && (
            <div className="crisis">At least one post has crisis-like language. A person should read it. In Canada or the US, anyone in crisis can call or text <b>988</b> (988.ca, 988lifeline.org).</div>
          )}

          {single ? (
            <div className="panel">
              <h2>Scores</h2>
              {Object.entries(single.probs).map(([l, p]) => <Bar key={l} label={l} value={p} />)}
              <Bar label="stress" value={single.stress} tone="mid" />
              <Bar label="crisis-like" value={single.crisis} tone={single.attention ? "warn" : ""} />
            </div>
          ) : (
            <div className="panel">
              <h2>What the posts resemble</h2>
              {Object.entries(res.communities).map(([l, n]) => <Bar key={l} label={l} value={n / res.total} />)}
            </div>
          )}

          {!single && (
            <label className="toggle"><input type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} /> Only show posts that may need attention</label>
          )}
          <div className="list">{items.map((it, k) => <Item key={k} it={it} />)}</div>
        </section>
      )}

      <footer className="note">
        Research prototype from COMP 8790 Group 2. Not a diagnosis: it shows which community a post resembles, how stressed it reads, and whether it has crisis-like language. It misses about 1 in 5 crisis-style posts and can flag quotes or dark jokes. A human always decides. Usernames are never shown or stored, and nothing is saved.
      </footer>
    </div>
  );
}
