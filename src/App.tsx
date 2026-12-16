import React, { useEffect, useState } from "react";
import layout from "./data/w0p1_layout.json";
import { LessonVideo, type PauseUI } from "./components/LessonVideo";
import { TerminalSim } from "./components/TerminalSim";
import { Podcast } from "./components/Podcast";
import { Anatomy, Mission, Quiz, ROUNDS, SelectLab, Shape, Survivors, WhereLab } from "./activities";
import { S1 } from "./video/S1";
import { S2 } from "./video/S2";
import { S3 } from "./video/S3";
import { S4 } from "./video/S4";
import type { Seg } from "./video/kit";
import { DeeIcon, CAN_DOWNLOAD, award, getPref, isDone, resetProgress, setPref, useProgress } from "./ui";

const L = layout as unknown as Record<string, Seg & { title: string }>;
export type StepProps = { next?: () => void };
type Step = { id: string; title: string; kind: "video" | "do"; blurb: string; mins?: number; video?: { seg: string; comp: React.FC<{ seg: Seg }>; pauses?: Record<string, PauseUI> }; Do?: React.FC<StepProps> };

const P1: Record<string, PauseUI> = { anatomy: (d) => <Anatomy done={d} /> };
const P3: Record<string, PauseUI> = { shape: (d) => <Shape done={d} /> };
const P4: Record<string, PauseUI> = { survivors: (d) => <Survivors id="w0p1-pause4" rounds={[ROUNDS[0]]} done={d} /> };
const NO_PAUSES: Record<string, PauseUI> = {};

const W0P1: Step[] = [
  { id: "s1", title: "What is a database?", kind: "video", blurb: "Tables, rows, columns, values, and why not just a spreadsheet.", video: { seg: "s1", comp: S1, pauses: P1 } },
  { id: "s2", title: "Talking to a database", kind: "video", blurb: "DBMS, SQL, and opening a database in a terminal.", video: { seg: "s2", comp: S2 } },
  { id: "term", title: "Your first session", kind: "do", mins: 3, blurb: "Open movies.db in a terminal and look around.", Do: TerminalSim },
  { id: "s3", title: "SELECT: choosing columns", kind: "video", blurb: "SELECT, *, naming columns, quotes, semicolons, LIMIT.", video: { seg: "s3", comp: S3, pauses: P3 } },
  { id: "select", title: "SELECT lab", kind: "do", mins: 5, blurb: "Five small queries, checked as you go.", Do: SelectLab },
  { id: "s4", title: "WHERE: choosing rows", kind: "video", blurb: "=, !=, NOT, AND, OR, and the parentheses trap.", video: { seg: "s4", comp: S4, pauses: P4 } },
  { id: "where", title: "WHERE lab", kind: "do", mins: 8, blurb: "A survival game, then six filters of your own.", Do: WhereLab },
  { id: "quiz", title: "Mini test", kind: "do", mins: 4, blurb: "Eight questions, including spot-the-bug.", Do: Quiz },
  { id: "mission", title: "Mission: cat café", kind: "do", mins: 8, blurb: "Everything from this part, on a table you've never seen.", Do: Mission },
];
const VIDEOS = W0P1.filter((s) => s.video);
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const stepLen = (s: Step) => (s.video ? mmss(L[s.video.seg].total) : `~${s.mins} min`);
const EPISODE_LEN = VIDEOS.reduce((a, s) => a + L[s.video!.seg].total, 0);

type Mode = "learn" | "watch" | "listen";
const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: "learn", label: "✎ Learn", hint: "videos that stop to ask you, plus practice" },
  { id: "watch", label: "▶ Watch", hint: `all the videos back to back · ${mmss(EPISODE_LEN)}` },
  { id: "listen", label: "♫ Podcast", hint: "Table Talk: the course as a two-voice podcast, made for listening" },
];

function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => { const f = () => setH(location.hash.slice(1)); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return h;
}
let autoplayNext = false; // set when you press Continue/Next, so the next video starts by itself
const goStep = (id: string, auto = false) => { autoplayNext = auto; location.hash = `w0p1-${id}`; };
const goWatch = (id: string, auto = false) => { autoplayNext = auto; location.hash = `w0p1-watch-${id}`; };

export const App: React.FC = () => {
  const p = useProgress();
  const h = useHash();
  const inLesson = h.startsWith("w0p1");
  const done = W0P1.filter((s) => p.done.includes(`step-${s.id}`)).length;
  const parts = h.split(/[-/]/);
  return (
    <>
      <div className="top"><div className="topin">
        <a className="brand" href="#">CS50 SQL, <b>explained</b></a>
        <a className={`toplink ${h === "podcast" ? "on" : ""}`} href="#podcast">♫ Podcast</a>
        {inLesson && <span className="crumb">Week 0 · Querying · Part 1 <span className="meter"><i style={{ width: `${(done / W0P1.length) * 100}%` }} /></span> {done}/{W0P1.length}</span>}
        <span className="xp">⚡ {p.xp} XP</span>
      </div></div>
      {h === "podcast" || parts[1] === "listen" ? <Podcast /> : !inLesson ? <Home /> : parts[1] === "watch" ? <WatchPage key={h} id={parts[2]} /> : <Lesson key={h} stepId={parts[1]} />}
      <footer className="foot muted">
        A personal study companion for CS50 SQL, not made by or affiliated with Harvard. Music: “Wholesome” by Kevin MacLeod (incompetech.com),
        licensed under Creative Commons: By Attribution 4.0 (edited). Movie facts are for practice; the cat café is made up.
      </footer>
    </>
  );
};

/** The three ways to take a part, as one segmented switch. */
const ModeSwitch: React.FC<{ mode: Mode }> = ({ mode }) => (
  <div className="seg" role="tablist" aria-label="How to take this part">
    {MODES.map((m) => (
      <button key={m.id} role="tab" aria-selected={mode === m.id} className={mode === m.id ? "on" : ""} title={m.hint}
        onClick={() => { if (m.id === "learn") goStep(getPref("last", "s1")); else if (m.id === "watch") goWatch("s1"); else location.hash = "podcast"; }}>{m.label}</button>
    ))}
  </div>
);

// ---------------- home ----------------
const Home: React.FC = () => {
  const p = useProgress();
  const doneSteps = W0P1.filter((s) => p.done.includes(`step-${s.id}`)).length;
  const last = getPref<string | null>("last", null);
  const resume = W0P1.find((s) => s.id === last) ?? W0P1.find((s) => !isDone(`step-${s.id}`)) ?? W0P1[0];
  const upcoming = [["Week 1", "Relating"], ["Week 2", "Designing"], ["Week 3", "Writing"], ["Week 4", "Viewing"], ["Week 5", "Optimizing"], ["Week 6", "Scaling"], ["Finale", "Your final project"]];
  return (
    <div className="page">
      <section className="hero">
        <DeeIcon size={96} />
        <div>
          <span className="kicker">CS50's Introduction to Databases with SQL</span>
          <h1 className="riso" style={{ marginTop: "0.6rem" }}>Learn it properly, without the slog.</h1>
          <p className="muted">Short narrated lessons that stop to ask you first, a real database to type into, and a mission at the end of every part. Or just watch, or listen.</p>
        </div>
        <div className="hero-cta">
          <button className="primary big" autoFocus onClick={() => goStep(resume.id, true)}>{doneSteps ? "Continue" : "Start Week 0"} →</button>
          <span className="muted" style={{ fontSize: "0.85rem" }}>{doneSteps ? <>Next: <b>{resume.title}</b></> : "Part 1 · about 40 minutes"}</span>
        </div>
      </section>

      <section className="card pink current" aria-label="Week 0">
        <div className="current-head">
          <span className="pill">Week 0</span>
          <h2 className="riso ink">Querying</h2>
          <span className="muted" style={{ marginLeft: "auto", fontSize: "0.9rem" }}>Part 1: {doneSteps}/{W0P1.length} steps</span>
          <span className="meter"><i style={{ width: `${(doneSteps / W0P1.length) * 100}%` }} /></span>
        </div>
        <div className="parts3">
          <div className="part">
            <span className="label">Part 1 · ready</span>
            <span className="t">Your first questions</span>
            <span className="muted" style={{ fontSize: "0.88rem" }}>What a database is · SQL & SQLite · SELECT · LIMIT · WHERE</span>
            <div className="row" style={{ marginTop: "0.4rem" }}>
              <button className="primary small" onClick={() => goStep(resume.id, true)}>✎ Interactive</button>
              <button className="small" onClick={() => goWatch("s1", true)}>▶ Watch · {mmss(EPISODE_LEN)}</button>
              <button className="small" onClick={() => { location.hash = "podcast"; }}>♫ Podcast</button>
            </div>
          </div>
          <div className="part soon"><span className="label">Part 2 · soon</span><span className="t">Finding things</span><span style={{ fontSize: "0.88rem" }}>NULL · LIKE · ranges · ORDER BY</span></div>
          <div className="part soon"><span className="label">Part 3 · soon</span><span className="t">Counting & summing</span><span style={{ fontSize: "0.88rem" }}>COUNT · AVG · MIN/MAX · SUM · DISTINCT</span></div>
        </div>
      </section>

      <section className="card yellow current row" style={{ gap: "1.2rem", flexWrap: "nowrap" }} aria-label="Podcast">
        <div style={{ fontSize: "2.4rem" }} aria-hidden>♫</div>
        <div style={{ flex: 1 }}>
          <span className="label">New · the podcast</span>
          <h2 className="riso ink" style={{ marginTop: "0.2rem" }}>Table Talk</h2>
          <div className="muted" style={{ fontSize: "0.95rem" }}>The whole course as a two-voice conversation, nine episodes made for listening while you cook or walk. Hear the big ideas first, then learn them hands-on. Start with “The map”.</div>
        </div>
        <button className="primary" onClick={() => { location.hash = "podcast"; }}>Listen →</button>
      </section>

      <div className="section-title">Coming up</div>
      <div className="upcoming">{upcoming.map(([k, n]) => <div key={k} className="tile"><span className="label">{k}</span><b>{n}</b></div>)}</div>
      <div className="row" style={{ marginTop: "1.2rem" }}><ResetButton /></div>
    </div>
  );
};

const ResetButton: React.FC = () => {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const id = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(id); }, [armed]);
  return <button className="ghost small" onClick={() => (armed ? (resetProgress(), setArmed(false)) : setArmed(true))}>{armed ? "Click again to reset everything" : "Reset my progress"}</button>;
};

// ---------------- shared sidebar ----------------
const Side: React.FC<{ mode: Mode; current: string }> = ({ mode, current }) => {
  useProgress();
  const list = mode === "learn" ? W0P1 : VIDEOS;
  return (
    <aside className="side" aria-label="Lesson steps">
      <a href="#" className="back">← Course map</a>
      <div className="side-title">Part 1 · Your first questions</div>
      <div style={{ marginBottom: "0.8rem" }}><ModeSwitch mode={mode} /></div>
      {mode !== "listen" && (
        <ol className="steps">
          {list.map((s) => (
            <li key={s.id}>
              <button className={`${s.id === current ? "on" : ""} ${isDone(`step-${s.id}`) ? "done" : ""}`} aria-current={s.id === current ? "step" : undefined}
                onClick={() => (mode === "learn" ? goStep(s.id) : goWatch(s.id, true))}>
                <span className="ico">{isDone(`step-${s.id}`) ? "✓" : s.kind === "video" ? "▶" : "✎"}</span>
                <span className="st">{s.title}</span>
                <span className="len">{stepLen(s)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
};

// ---------------- interactive ----------------
const Lesson: React.FC<{ stepId?: string }> = ({ stepId }) => {
  useProgress();
  const idx = Math.max(0, W0P1.findIndex((s) => s.id === stepId));
  const step = W0P1[idx];
  const prevStep = W0P1[idx - 1], nextStep = W0P1[idx + 1];
  const [auto] = useState(() => { const a = autoplayNext; autoplayNext = false; return a; });
  useEffect(() => { window.scrollTo({ top: 0 }); setPref("last", step.id); }, [step.id]);
  const finish = () => award(`step-${step.id}`, step.kind === "video" ? 20 : 10);
  const next = () => { if (step.kind === "do") finish(); if (nextStep) goStep(nextStep.id, true); else { finish(); location.hash = ""; } };
  const done = isDone(`step-${step.id}`);
  return (
    <div className="lesson">
      <Side mode="learn" current={step.id} />
      <main className={`main ${step.kind === "video" ? "watch" : "practice"}`}>
        <header className="step-head">
          <div className="titles">
            <span className="label">Step {idx + 1} of {W0P1.length} · {step.kind === "video" ? "Watch" : "Practice"}</span>
            <h1 className="riso">{step.title}</h1>
            <span className="muted blurb">{step.blurb}</span>
          </div>
          <nav className="nav" aria-label="Step navigation">
            <button className="small" onClick={() => (prevStep ? goStep(prevStep.id) : (location.hash = ""))} title={prevStep ? `Back: ${prevStep.title}` : "Course map"}>← Back</button>
            <button className={`small ${done || step.kind === "do" ? "primary" : ""}`} onClick={next} title={nextStep ? `Next: ${nextStep.title}` : "Finish part 1"}>
              {nextStep ? (step.kind === "video" && !done ? `Skip to ${nextStep.title}` : `Next: ${nextStep.title}`) : "Finish part 1 ✓"} →</button>
          </nav>
        </header>
        {step.video && <LessonVideo key={step.id} seg={L[step.video.seg]} comp={step.video.comp} pauses={step.video.pauses} autoplay={auto}
          onEnd={finish} next={nextStep ? { title: nextStep.title, go: next } : undefined} />}
        {step.Do && <step.Do key={step.id} next={next} />}
      </main>
    </div>
  );
};

// ---------------- watch: the videos back to back, no stops ----------------
const WatchPage: React.FC<{ id?: string }> = ({ id }) => {
  const idx = Math.max(0, VIDEOS.findIndex((s) => s.id === id));
  const step = VIDEOS[idx], nextV = VIDEOS[idx + 1];
  const [auto] = useState(() => { const a = autoplayNext; autoplayNext = false; return a; });
  useEffect(() => { setPref("mode", "watch"); }, []);
  return (
    <div className="lesson">
      <Side mode="watch" current={step.id} />
      <main className="main watch">
        <header className="step-head">
          <div className="titles">
            <span className="label">Watch mode · chapter {idx + 1} of {VIDEOS.length} · no stops</span>
            <h1 className="riso">{step.title}</h1>
          </div>
          <nav className="nav">
            {CAN_DOWNLOAD && <a className="btn small" href="media/w0p1.mp4" download="CS50 SQL - Week 0 Part 1.mp4" style={{ boxShadow: "2px 2px 0 var(--ink)" }}>⤓ MP4</a>}
            <button className="small" disabled={idx === 0} onClick={() => goWatch(VIDEOS[idx - 1].id, true)}>← Prev</button>
            <button className="small" disabled={!nextV} onClick={() => goWatch(nextV.id, true)}>Next →</button>
          </nav>
        </header>
        <LessonVideo key={step.id} seg={L[step.video!.seg]} comp={step.video!.comp} pauses={NO_PAUSES} autoplay={auto} autoNext
          onEnd={() => award(`step-${step.id}`, 20)} next={nextV ? { title: nextV.title, go: () => goWatch(nextV.id, true) } : undefined} />
      </main>
    </div>
  );
};
