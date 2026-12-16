import React, { useEffect, useMemo, useState } from "react";
import { toks } from "./video/kit";
import type { Result } from "./db";

// ---------- progress (kept in this browser) ----------
const KEY = "cs50sql-course-v1";
type Progress = { xp: number; done: string[] };
const read = (): Progress => { try { return { xp: 0, done: [], ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { xp: 0, done: [] }; } };
let P: Progress = read();
const subs = new Set<() => void>();
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* storage may be off */ } subs.forEach((f) => f()); };
export function useProgress() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((n) => n + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return P;
}
/** Mark something done once and award XP for it. Returns true the first time. */
export function award(id: string, xp: number) {
  if (P.done.includes(id)) return false;
  P = { ...P, xp: P.xp + xp, done: [...P.done, id] }; write();
  const badge = document.querySelector(".xp") as HTMLElement | null;
  badge?.classList.remove("bump"); void badge?.offsetWidth; badge?.classList.add("bump");
  toast(`+${xp} XP`);
  return true;
}

// ---------- small things that make it feel smooth ----------
/** A short message that floats up under the XP badge and fades. */
export function toast(text: string) {
  const el = document.createElement("div");
  el.className = "toast"; el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1600);
}
/** Remembered settings (captions, speed, last step), kept in this browser. */
export function getPref<T>(k: string, d: T): T { try { const v = localStorage.getItem(`cs50sql-pref-${k}`); return v === null ? d : (JSON.parse(v) as T); } catch { return d; } }
export function setPref(k: string, v: unknown) { try { localStorage.setItem(`cs50sql-pref-${k}`, JSON.stringify(v)); } catch { /* ignore */ } }
export const isDone = (id: string) => P.done.includes(id);
export function resetProgress() { P = { xp: 0, done: [] }; setPref("last", null); write(); }

// ---------- SQL shown in colour ----------
export const Sql: React.FC<{ children: string; inline?: boolean }> = ({ children, inline }) => {
  const parts = toks(children).map((k, i) => (
    <span key={i} className={k.k === "kw" ? "kw" : k.k === "name" ? "nm" : k.k === "val" ? "vl" : undefined}>{k.s}</span>
  ));
  return inline ? <code style={{ fontFamily: "var(--mono)", fontWeight: 700 }}>{parts}</code> : <div className="sql">{parts}</div>;
};

// ---------- a result table ----------
export const DataTable: React.FC<{ result: Result; max?: number; rowClass?: (i: number) => string | undefined; onRow?: (i: number) => void; caption?: string }> = ({ result, max = 50, rowClass, onRow, caption }) => (
  <div className="scroll">
    <table className="data">
      {caption && <caption className="muted" style={{ textAlign: "left", paddingBottom: 6, fontSize: "0.875rem" }}>{caption}</caption>}
      <thead><tr>{result.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
      <tbody>
        {result.rows.slice(0, max).map((r, i) => (
          <tr key={i} className={[onRow ? "pick" : "", rowClass?.(i) ?? ""].join(" ")} onClick={onRow ? () => onRow(i) : undefined}>
            {r.map((v, j) => <td key={j}>{v === null ? <i className="muted">NULL</i> : String(v)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    {result.rows.length > max && <div className="muted" style={{ fontSize: "0.875rem", marginTop: 6 }}>…and {result.rows.length - max} more rows</div>}
    <div className="muted" style={{ fontSize: "0.8125rem", marginTop: 6 }}>{result.rows.length} row{result.rows.length === 1 ? "" : "s"} × {result.columns.length} column{result.columns.length === 1 ? "" : "s"}</div>
  </div>
);

// ---------- Dee, still ----------
export const DeeIcon: React.FC<{ size?: number; mood?: "happy" | "wow" | "think" }> = ({ size = 90, mood = "happy" }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 200 230" aria-hidden>
    <path d="M 20 40 L 20 190 A 80 26 0 0 0 180 190 L 180 40" fill="#2f5bd8" stroke="#1d1b22" strokeWidth={6} />
    <ellipse cx={100} cy={40} rx={80} ry={26} fill="#5f85ec" stroke="#1d1b22" strokeWidth={6} />
    <ellipse cx={72} cy={112} rx={13} ry={17} fill="#fff" stroke="#1d1b22" strokeWidth={4} /><ellipse cx={128} cy={112} rx={13} ry={17} fill="#fff" stroke="#1d1b22" strokeWidth={4} />
    <circle cx={75} cy={115} r={6} fill="#1d1b22" /><circle cx={131} cy={115} r={6} fill="#1d1b22" />
    {mood === "happy" && <path d="M 78 145 Q 100 165 122 145" fill="none" stroke="#1d1b22" strokeWidth={6} strokeLinecap="round" />}
    {mood === "wow" && <ellipse cx={100} cy={152} rx={11} ry={14} fill="#1d1b22" />}
    {mood === "think" && <path d="M 82 152 L 118 146" stroke="#1d1b22" strokeWidth={6} strokeLinecap="round" />}
    <circle cx={52} cy={140} r={9} fill="#ff4fa3" opacity={0.75} /><circle cx={148} cy={140} r={9} fill="#ff4fa3" opacity={0.75} />
  </svg>
);

/** A multiple-choice question that teaches on every answer. */
export const Choice: React.FC<{ q: React.ReactNode; options: React.ReactNode[]; correct: number; why: React.ReactNode; wrongWhy?: Record<number, React.ReactNode>; onRight?: (firstTry: boolean) => void }> = ({ q, options, correct, why, wrongWhy = {}, onRight }) => {
  const [tried, setTried] = useState<number[]>([]);
  const right = tried.includes(correct);
  // shuffle the options, the same way every time for a given question (so the answer isn't always first)
  const order = useMemo(() => {
    // seed from the options' text, then a proper small PRNG (mulberry32) for a fair Fisher–Yates shuffle
    const key = options.map((o) => (typeof o === "string" ? o : JSON.stringify((o as any)?.props ?? o))).join("|");
    let seed = 2166136261; for (let i = 0; i < key.length; i++) seed = Math.imul(seed ^ key.charCodeAt(i), 16777619);
    const rand = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const idx = options.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  }, [q, options]);
  const last = tried[tried.length - 1];
  return (
    <div className="stack">
      <div style={{ fontWeight: 700, fontSize: "1.1875rem" }}>{q}</div>
      <div style={{ display: "grid", gap: 10 }}>
        {order.map((i) => [options[i], i] as const).map(([o, i]) => (
          <button key={i} disabled={right || tried.includes(i)} className={tried.includes(i) ? (i === correct ? "right" : "wrong") : ""} style={{ justifyContent: "flex-start", textAlign: "left" }}
            onClick={() => { setTried([...tried, i]); if (i === correct) onRight?.(tried.length === 0); }}>{o}</button>
        ))}
      </div>
      {last !== undefined && last !== correct && !right && <div className="err">{wrongWhy[last] ?? "Not quite. Have another go."}</div>}
      {right && <div className="ok">{why}</div>}
    </div>
  );
};
/** Downloads work on a normal site; a sandboxed frame (the claude.ai artifact) refuses them. */
export const CAN_DOWNLOAD = (() => { try { return window.top === window.self; } catch { return false; } })();
