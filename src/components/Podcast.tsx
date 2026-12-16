import React, { useEffect, useMemo, useRef, useState } from "react";
import { DeeIcon, CAN_DOWNLOAD, getPref, setPref } from "../ui";

type Ep = {
  n: number; week: string; title: string; episode: string; blurb: string; takeaways: string[]; src: string | null; total: number; pending?: boolean; words?: number;
  sections: { id: string; title: string; start: number; dur: number }[]; lines: { t: number; who: string; text: string; section: string }[];
};
// every episode has a JSON in src/data/pod/: the built ones with audio, the others script-only until they're recorded
const FILES = import.meta.glob("../data/pod/*.json", { eager: true, import: "default" }) as Record<string, Ep>;
for (const e of Object.values(FILES)) if (e.src) e.src = e.src.replace(/^\//, "");
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const RATES = [1, 1.25, 1.5, 1.75, 0.75];

/** Table Talk: the course as a two-voice podcast, made for listening before the hands-on lessons. */
export const Podcast: React.FC = () => {
  const eps = useMemo(() => Object.values(FILES).sort((a, b) => a.n - b.n), []);
  const ready = eps.filter((e) => !e.pending);
  const byN = useMemo(() => new Map(eps.map((e) => [e.n, e])), [eps]);
  const [n, setN] = useState<number>(() => { const k = getPref("pod-ep", ready[0]?.n ?? 0); return byN.has(k) ? k : ready[0]?.n ?? 0; });
  const ep = byN.get(n);
  const live = !!ep && !ep.pending && !!ep.src;
  const a = useRef<HTMLAudioElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(() => getPref("rate", 1));
  const autoplay = useRef(false);
  const si = live ? Math.max(0, ep!.sections.findLastIndex((s) => t >= s.start - 0.05)) : -1;
  const li = live ? ep!.lines.findLastIndex((l) => t >= l.t - 0.1) : -1;
  const curRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLElement>(null);
  // keep the current line centred inside the transcript panel only (never scroll the page itself)
  useEffect(() => { const box = boxRef.current, el = curRef.current; if (!box || !el) return;
    box.scrollTo({ top: el.offsetTop - box.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" }); }, [li]);
  useEffect(() => { boxRef.current?.scrollTo({ top: 0 }); }, [n]);

  function pick(k: number, play = false) { setN(k); setPref("pod-ep", k); setT(0); setPlaying(false); autoplay.current = play && !byN.get(k)?.pending;
    // on a phone the player sits above the list: bring it back into view
    if (matchMedia("(max-width: 700px)").matches) requestAnimationFrame(() => playerRef.current?.scrollIntoView({ block: "start" })); }
  const toSection = (id: string) => { const box = boxRef.current, h = box?.querySelector(`[data-sec="${id}"]`) as HTMLElement | null; if (box && h) box.scrollTo({ top: h.offsetTop - box.offsetTop - 8, behavior: "smooth" }); };

  useEffect(() => {
    const el = a.current; if (!el || !ep || !live) return;
    el.playbackRate = rate;
    const resumeAt = getPref<Record<string, number>>("pod-pos", {})[String(n)] ?? 0;
    const onMeta = () => { if (resumeAt > 5 && resumeAt < ep.total - 10) { el.currentTime = resumeAt; setT(resumeAt); } if (autoplay.current) { autoplay.current = false; el.play().catch(() => {}); } };
    const onTime = () => { setT(el.currentTime); const pos = getPref<Record<string, number>>("pod-pos", {}); pos[String(n)] = Math.floor(el.currentTime); setPref("pod-pos", pos); };
    const onPlay = () => setPlaying(true), onPause = () => setPlaying(false);
    const onEnded = () => { setPlaying(false); const pos = getPref<Record<string, number>>("pod-pos", {}); pos[String(n)] = 0; setPref("pod-pos", pos);
      const next = ready.find((e) => e.n > n); if (next) pick(next.n, true); };
    el.addEventListener("loadedmetadata", onMeta); el.addEventListener("timeupdate", onTime); el.addEventListener("play", onPlay); el.addEventListener("pause", onPause); el.addEventListener("ended", onEnded);
    const ms = navigator.mediaSession;
    if (ms) {
      ms.metadata = new MediaMetadata({ title: `${ep.n}. ${ep.title}`, artist: "Table Talk", album: "CS50 SQL, explained by ear" });
      ms.setActionHandler("play", () => el.play()); ms.setActionHandler("pause", () => el.pause());
      ms.setActionHandler("seekbackward", () => { el.currentTime = Math.max(0, el.currentTime - 15); });
      ms.setActionHandler("seekforward", () => { el.currentTime = el.currentTime + 15; });
      ms.setActionHandler("previoustrack", () => { const p = [...ready].reverse().find((e) => e.n < n); if (p) pick(p.n, true); });
      ms.setActionHandler("nexttrack", () => { const x = ready.find((e) => e.n > n); if (x) pick(x.n, true); });
    }
    const onKey = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)) return;
      if (e.key === " ") { e.preventDefault(); el.paused ? el.play() : el.pause(); }
      else if (e.key === "ArrowLeft") el.currentTime = Math.max(0, el.currentTime - 15);
      else if (e.key === "ArrowRight") el.currentTime = el.currentTime + 15;
    };
    addEventListener("keydown", onKey);
    return () => { el.removeEventListener("loadedmetadata", onMeta); el.removeEventListener("timeupdate", onTime); el.removeEventListener("play", onPlay); el.removeEventListener("pause", onPause); el.removeEventListener("ended", onEnded); removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, ep]);

  const seek = (s: number) => { if (a.current) { a.current.currentTime = s; setT(s); } };
  const toggle = () => { const el = a.current; if (el) el.paused ? el.play() : el.pause(); };
  const cycleRate = () => { const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; setRate(r); setPref("rate", r); if (a.current) a.current.playbackRate = r; };
  const readyMins = Math.round(ready.reduce((s, e) => s + e.total, 0) / 60);

  return (
    <div className="page pod">
      {live && <audio ref={a} src={ep!.src!} preload="metadata" key={ep!.src!} />}
      <header className="pod-head">
        <div>
          <span className="kicker">The podcast · listen before you dive in</span>
          <h1 className="riso" style={{ marginTop: "0.4rem" }}>Table Talk</h1>
        </div>
        <p className="muted">The whole course as a conversation between Nora, who knows it, and Sam, who's learning it with you. Stories, analogies and the big ideas, so the hands-on lessons have somewhere to land. Pick any episode from the list.</p>
      </header>

      <div className="pod-grid">
        {/* 1 · the episodes: the main navigation */}
        <nav className="panel season" aria-label="Episodes">
          <div className="panel-head"><span className="label">Season 1 · 9 episodes</span><span className="pill">{ready.length} to listen · {readyMins} min</span></div>
          <div className="panel-body eplist">
            {eps.map((e) => {
              const pos = getPref<Record<string, number>>("pod-pos", {})[String(e.n)] ?? 0;
              return (
                <button key={e.n} className={`ep ${e.pending ? "pending" : "ready"} ${e.n === n ? "on" : ""}`} onClick={() => pick(e.n, true)} aria-current={e.n === n}>
                  <span className="ico">{e.pending ? "📄" : e.n === n && playing ? "❚❚" : "▶"}</span>
                  <span className="txt"><span className="meta">{e.n === 0 ? "Start here" : `Episode ${e.n} · ${e.week}`}</span><b>{e.title}</b>
                    {!e.pending && pos > 5 && <span className="minibar"><i style={{ width: `${Math.min(100, (pos / e.total) * 100)}%` }} /></span>}</span>
                  <span className="len">{e.pending ? "script" : mmss(e.total)}</span>
                </button>
              );
            })}
            {ready.length < eps.length && <div className="muted" style={{ fontSize: "0.8rem", padding: "0.6rem 0.4rem 0" }}>📄 = script ready, audio being recorded. Each one appears here as soon as it is recorded. Until then you can read it.</div>}
          </div>
        </nav>

        {/* 2 · the selected episode */}
        <section className="panel blue player-panel" aria-label="Player" ref={playerRef}>
          {ep && (
            <div className="panel-body" style={{ display: "grid", gap: "1rem", alignContent: "start" }}>
              <div className="row" style={{ gap: "1rem", flexWrap: "nowrap" }}>
                <DeeIcon size={56} mood={playing ? "happy" : "think"} />
                <div style={{ minWidth: 0 }}>
                  <span className="label">{ep.n === 0 ? "Start here" : `Episode ${ep.n} · ${ep.week}`}</span>
                  <h2 className="riso ink" style={{ fontSize: "clamp(1.4rem, 1.9vw, 2rem)" }}>{ep.title}</h2>
                  <span className="muted" style={{ fontSize: "0.9rem" }}>{live ? <>Now: {ep.sections[si]?.title}</> : ep.blurb}</span>
                </div>
              </div>
              {live ? <>
                <div className="scrub listen-scrub" onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * ep.total); }}>
                  <div className="rail"><div className="fill" style={{ width: `${(t / ep.total) * 100}%` }} /></div>
                  {ep.sections.slice(1).map((s) => <div key={s.id} className="tick" style={{ left: `${(s.start / ep.total) * 100}%` }} title={s.title} />)}
                  <div className="knob" style={{ left: `${(t / ep.total) * 100}%` }} />
                </div>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span style={{ font: "600 0.85rem var(--mono)", color: "var(--soft)" }}>{mmss(t)} / {mmss(ep.total)}</span>
                  <div className="row" style={{ gap: "0.7rem" }}>
                    <button className="small" onClick={() => seek(Math.max(0, t - 15))} aria-label="Back 15 seconds">↺ 15</button>
                    <button className="primary listen-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
                    <button className="small" onClick={() => seek(Math.min(ep.total, t + 15))} aria-label="Forward 15 seconds">15 ↻</button>
                  </div>
                  <div className="row" style={{ gap: "0.5rem" }}>
                    <button className="small" onClick={cycleRate} title="Speed">{rate}×</button>
                    {CAN_DOWNLOAD && <a className="btn small" href={ep.src!} download={`Table Talk ${String(ep.n).padStart(2, "0")} - ${ep.title}.mp3`} style={{ boxShadow: "2px 2px 0 var(--ink)" }}>⤓ MP3</a>}
                  </div>
                </div>
              </> : (
                <div className="tip">📄 <b>Audio arrives tomorrow, around 9:15.</b> The script is finished (about {Math.round((ep.words ?? 2000) / 160)} minutes of conversation) and it's all in the panel on the right, so you can read it now.</div>
              )}
              <ol className="chapters">
                {ep.sections.map((s, i) => (
                  <li key={s.id}><button className={i === si ? "on" : ""} onClick={() => { if (live) { seek(s.start); a.current?.play(); } else toSection(s.id); }}>
                    <span className="len">{live ? mmss(s.start) : String(i + 1).padStart(2, "0")}</span><span>{s.title}</span><span className="len">{live ? mmss(s.dur) : ""}</span></button></li>
                ))}
              </ol>
              {ep.takeaways?.length > 0 && (
                <div className="card green" style={{ boxShadow: "4px 4px 0 var(--green)" }}>
                  <div className="label" style={{ marginBottom: "0.6rem" }}>After this episode, you'll know</div>
                  <ul className="keys">{ep.takeaways.map((k) => <li key={k}><span>{k}</span></li>)}</ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 3 · what's being said */}
        <section className="panel transcript" aria-label="Transcript">
          <div className="panel-head"><span className="label">{live ? "Transcript" : "Script"}</span><span className="muted" style={{ fontSize: "0.8rem" }}>{live ? "click a line to jump there" : "read it now, listen tomorrow"}</span></div>
          <div className="panel-body convo" ref={boxRef} style={{ position: "relative" }}>
            {ep?.sections.map((s) => (
              <React.Fragment key={s.id}>
                <div className="label" data-sec={s.id} style={{ margin: "0.8rem 0 0.2rem" }}>{s.title}</div>
                {ep.lines.map((l, i) => l.section === s.id && (
                  <div key={i} ref={i === li ? curRef : undefined} className={`say ${l.who === "Nora" ? "nora" : "sam"} ${!live ? "said" : i === li ? "now" : i < li ? "said" : ""}`} onClick={() => live && seek(l.t)}>
                    <b>{l.who}</b><span>{l.text}</span>
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </section>
      </div>
      <p className="muted" style={{ fontSize: "0.75rem", marginTop: "1rem" }}>Theme: “Hep Cats” by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (edited).</p>
    </div>
  );
};
