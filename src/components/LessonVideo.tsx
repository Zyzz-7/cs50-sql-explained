import React, { useCallback, useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { FPS, type Seg } from "../video/kit";
import { getPref, setPref } from "../ui";

export type PauseUI = (done: () => void) => React.ReactNode;

function captionAt(seg: Seg, t: number) {
  const a = seg.anchors, s = t - seg.intro;
  for (let k = 0; k < a.length - 1; k += 2) {
    if (s >= a[k][1] - 0.05 && s <= (a[k + 2]?.[1] ?? a[k + 1][1] + 0.6)) return seg.text.slice(a[k][0], a[k + 1][0]).trim();
  }
  return "";
}
const typing = (e: KeyboardEvent) => { const el = e.target as HTMLElement; return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName); };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const RATES = [1, 1.25, 1.5, 1.75, 0.75];

/** A lesson video with its own control bar: it stops itself at "pause and predict" moments (marked on the timeline),
 *  remembers speed and captions, answers to the keyboard, and ends on a card that leads to the next step. */
export const LessonVideo: React.FC<{ seg: Seg; comp: React.FC<{ seg: Seg }>; pauses?: Record<string, PauseUI>; onEnd: () => void; next?: { title: string; go: () => void }; autoplay?: boolean; autoNext?: boolean }> = ({ seg, comp, pauses = {}, onEnd, next, autoplay, autoNext }) => {
  const ref = useRef<PlayerRef>(null);
  const box = useRef<HTMLDivElement>(null);
  const scrubEl = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cc, setCc] = useState(() => getPref("cc", false));
  const [rate, setRate] = useState(() => getPref("rate", 1));
  const [open, setOpen] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const answered = useRef(new Set<string>());
  const last = useRef(0);
  const total = Math.round(seg.total * FPS);

  const resume = useCallback((id: string) => { answered.current.add(id); setOpen(null); ref.current?.play(); }, []);
  const restart = useCallback(() => { setCount(null); answered.current.clear(); last.current = 0; setEnded(false); ref.current?.seekTo(0); ref.current?.play(); }, []);
  const toggle = useCallback(() => { const p = ref.current; if (!p || open) return; if (ended) restart(); else p.isPlaying() ? p.pause() : p.play(); }, [open, ended, restart]);
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else box.current?.requestFullscreen?.(); };
  const cycleRate = () => { const r = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; setRate(r); setPref("rate", r); };
  const toggleCc = () => setCc((v) => { setPref("cc", !v); return !v; });

  useEffect(() => {
    const p = ref.current; if (!p) return;
    (window as any).__lesson = p; // for testing from the console
    const onFrame = (e: { detail: { frame: number } }) => {
      const f = e.detail.frame;
      setFrame(f);
      for (const ps of seg.pauses) {
        const pf = Math.round(ps.t * FPS);
        // stop only when playback naturally crosses the pause (not when you scrub past it)
        if (pauses[ps.id] && !answered.current.has(ps.id) && last.current < pf && f >= pf && f - last.current < 12) {
          p.pause(); p.seekTo(pf); setOpen(ps.id);
        }
      }
      if (f < total - 5) setEnded(false);
      last.current = f;
    };
    const onEnded = () => { setEnded(true); setPlaying(false); onEnd(); if (autoNext && next) setCount(3); };
    const onPlay = () => setPlaying(true), onPause = () => setPlaying(false);
    p.addEventListener("frameupdate", onFrame as any); p.addEventListener("ended", onEnded);
    p.addEventListener("play", onPlay); p.addEventListener("pause", onPause);
    if (autoplay) setTimeout(() => { try { p.play(); } catch { /* the browser may want a click first */ } }, 250);
    return () => { p.removeEventListener("frameupdate", onFrame as any); p.removeEventListener("ended", onEnded); p.removeEventListener("play", onPlay); p.removeEventListener("pause", onPause); };
  }, [seg, pauses, onEnd, total, autoplay, autoNext, next]);

  // watch mode: roll on to the next chapter after a short countdown
  useEffect(() => {
    if (count === null) return;
    if (count <= 0) { next?.go(); return; }
    const id = setTimeout(() => setCount(count - 1), 1000);
    return () => clearTimeout(id);
  }, [count, next]);

  // keyboard: Space/K play-pause · ←/→ 5 s · C captions · F full screen · R restart · Esc skips a question · Enter = next after the end
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const p = ref.current; if (!p) return;
      if (open) { if (e.key === "Escape") { e.preventDefault(); resume(open); } return; }
      const k = e.key.toLowerCase();
      if (k === " " || k === "k") { e.preventDefault(); toggle(); }
      else if (k === "arrowleft") { e.preventDefault(); p.seekTo(Math.max(0, p.getCurrentFrame() - 5 * FPS)); }
      else if (k === "arrowright") { e.preventDefault(); p.seekTo(Math.min(total - 1, p.getCurrentFrame() + 5 * FPS)); }
      else if (k === "c") toggleCc();
      else if (k === "f") fullscreen();
      else if (k === "r") restart();
      else if (k === "enter" && ended && next) next.go();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, ended, next, resume, total, toggle, restart]);

  // the timeline: click or drag to seek
  const seekAt = (clientX: number) => {
    const r = scrubEl.current!.getBoundingClientRect();
    const f = Math.round(Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * (total - 1));
    last.current = f; ref.current?.seekTo(f); setFrame(f);
  };
  const onScrubDown = (e: React.PointerEvent) => {
    if (open) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId); seekAt(e.clientX);
    const move = (ev: PointerEvent) => seekAt(ev.clientX);
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  };

  const t = frame / FPS;
  const pct = (frame / Math.max(1, total - 1)) * 100;
  const line = cc ? captionAt(seg, t) : "";
  return (
    <div className="player" ref={box}>
      <div className="stage">
        <Player ref={ref} component={comp} inputProps={{ seg }} durationInFrames={total} fps={FPS} compositionWidth={1920} compositionHeight={1080}
          style={{ width: "100%", aspectRatio: "16 / 9", display: "block" }} controls={false} clickToPlay={!open && !ended} spaceKeyToPlayOrPause={false}
          playbackRate={rate} acknowledgeRemotionLicense />
        {line && !open && !ended && <div className="caption">{line}</div>}
        {open && pauses[open] && (
          <div className="overlay">
            <div className="card yellow stack">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="kicker">Pause and predict</span>
                <button className="ghost" onClick={() => resume(open)}>Skip, keep watching <kbd>Esc</kbd></button>
              </div>
              {pauses[open](() => resume(open))}
            </div>
          </div>
        )}
        {ended && !open && (
          <div className="overlay endcard">
            <div className="stack" style={{ textAlign: "center" }}>
              <div><span className="kicker">Done ✓</span></div>
              {next ? <>
                <div className="muted">Up next</div>
                <h2 className="riso" style={{ fontSize: "clamp(1.8rem, 3vw, 3rem)" }}>{next.title}</h2>
                <div className="row" style={{ justifyContent: "center" }}>
                  <button className="primary big" autoFocus onClick={next.go}>{count !== null ? `Playing in ${count}…` : "Continue"} <kbd>Enter</kbd></button>
                  {count !== null ? <button onClick={() => setCount(null)}>Stay here</button> : <button onClick={restart}>↺ Watch again</button>}
                </div>
              </> : <div><button onClick={restart}>↺ Watch again</button></div>}
            </div>
          </div>
        )}
        {!playing && !open && !ended && frame === 0 && (
          <button className="primary big" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", zIndex: 4 }} onClick={toggle}>▶ Watch · {mmss(seg.total)}</button>
        )}
      </div>
      <div className="ctl">
        <button className="play" onClick={toggle} aria-label={playing ? "Pause (Space)" : "Play (Space)"} disabled={!!open}>{playing ? "❚❚" : "▶"}</button>
        <span className="time">{mmss(t)} / {mmss(seg.total)}</span>
        <div className="scrub" ref={scrubEl} onPointerDown={onScrubDown} role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(seg.total)} aria-valuenow={Math.round(t)} tabIndex={-1}>
          <div className="rail"><div className="fill" style={{ width: `${pct}%` }} /></div>
          {seg.pauses.filter((p) => pauses[p.id]).map((p) => <div key={p.id} className="mark" style={{ left: `${(p.t / seg.total) * 100}%` }} title="A question stops the video here" />)}
          <div className="knob" style={{ left: `${pct}%` }} />
        </div>
        <button className="small" onClick={cycleRate} title="Speed">{rate}×</button>
        <button className={cc ? "small yes" : "small"} aria-pressed={cc} onClick={toggleCc} title="Captions (C)">CC</button>
        <button className="small" onClick={fullscreen} title="Full screen (F)" aria-label="Full screen">⛶</button>
      </div>
    </div>
  );
};
