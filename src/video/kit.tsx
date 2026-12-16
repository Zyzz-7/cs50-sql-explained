// The riso-print kit: paper, spot inks, tables, typed SQL, notes and Dee. Everything a lesson scene is made of.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
/** Relative in the browser (works under any host path); staticFile when Remotion renders the MP4. */
export const asset = (p: string) => ((globalThis as { remotion_staticBase?: string }).remotion_staticBase !== undefined ? staticFile(p) : p);
import { MOVIES, type Movie } from "../data/datasets";

export const FPS = 30;
export const INK = {
  paper: "#f6f1e7", ink: "#1d1b22", blue: "#2f5bd8", pink: "#ff4fa3", yellow: "#ffd93b", green: "#0fa36b", soft: "#6c6676",
};
export const FONT = {
  head: "'Archivo Variable', 'Archivo', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
  hand: "'Caveat', 'Comic Sans MS', cursive",
};

// ---------- time ----------
export type Seg = { intro: number; total: number; text: string; anchors: [number, number][]; pauses: { id: string; t: number }[] };
export const useT = () => useCurrentFrame() / FPS;
export function cueFor(seg: Seg) {
  const lower = seg.text.toLowerCase();
  return (phrase: string, nth = 0) => {
    let idx = -1;
    for (let k = 0; k <= nth; k++) idx = lower.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`cue not found: ${phrase}`);
    const a = seg.anchors;
    for (let k = 0; k < a.length - 1; k++) {
      const [c0, t0] = a[k], [c1, t1] = a[k + 1];
      if (idx >= c0 && idx <= c1) return seg.intro + (c1 === c0 ? t0 : t0 + ((idx - c0) / (c1 - c0)) * (t1 - t0));
    }
    return seg.intro + a[a.length - 1][1];
  };
}
const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const prog = (t: number, at: number, dur = 0.45) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const pop = (t: number, at: number, damping = 12) =>
  spring({ frame: Math.max(0, (t - at) * FPS), fps: FPS, config: { damping, stiffness: 180 } });
/** visible between two moments, with a fade at each end */
export const span = (t: number, a: number, b: number, f = 0.35) => Math.min(prog(t, a, f), 1 - prog(t, b, f));

// ---------- paper ----------
let grainUrl = "";
function grain() {
  if (grainUrl || typeof document === "undefined") return grainUrl;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!; const img = g.createImageData(256, 256);
  let seed = 12345; // the same grain in every browser tab (random grain differs per render worker and bloats the video)
  const rnd01 = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 200 + rnd01() * 55; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); grainUrl = c.toDataURL(); return grainUrl;
}
export const Paper: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: INK.paper, overflow: "hidden", fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "calt" 0' }}>
    {children}
    <AbsoluteFill style={{ backgroundImage: `url(${grain()})`, mixBlendMode: "multiply", opacity: 0.32, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "radial-gradient(1400px 900px at 50% 45%, rgba(0,0,0,0) 60%, rgba(60,40,60,0.10) 100%)", pointerEvents: "none" }} />
  </AbsoluteFill>
);

/** A heading printed in two inks, slightly out of register. */
export const Riso: React.FC<{ children: React.ReactNode; size?: number; color?: string; shadow?: string; style?: React.CSSProperties }> = ({ children, size = 96, color = INK.blue, shadow = INK.pink, style }) => (
  <div style={{ fontFamily: FONT.head, fontWeight: 850, fontStretch: "118%", fontSize: size, lineHeight: 1.02, color, letterSpacing: -1,
    textShadow: `${size * 0.035}px ${size * 0.03}px 0 ${shadow}`, ...style }}>{children}</div>
);

export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = INK.yellow, color = INK.ink, style }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: FONT.head, fontWeight: 750, fontSize: 30, padding: "6px 18px",
    borderRadius: 999, mixBlendMode: "multiply", ...style }}>{children}</span>
);

/** A handwritten note, optionally with a hand-drawn arrow toward (dx, dy). */
export const Note: React.FC<{ x: number; y: number; t: number; at: number; children: React.ReactNode; color?: string; size?: number; rot?: number; arrow?: [number, number]; until?: number }> = ({ x, y, t, at, children, color = INK.pink, size = 46, rot = -3, arrow, until = 1e9 }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  const p = prog(t, at + 0.15, 0.4);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o }}>
      <div style={{ fontFamily: FONT.hand, fontWeight: 700, fontSize: size, color, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap" }}>{children}</div>
      {arrow && (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
          <path d={`M 20 ${size * 0.6} Q ${arrow[0] * 0.3} ${arrow[1] * 0.75} ${arrow[0]} ${arrow[1]}`} fill="none" stroke={color} strokeWidth={5}
            strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - p)} />
          <path d={`M ${arrow[0] - 16} ${arrow[1] - 12} L ${arrow[0]} ${arrow[1]} L ${arrow[0] - 20} ${arrow[1] + 6}`} fill="none" stroke={color} strokeWidth={5}
            strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
        </svg>
      )}
    </div>
  );
};

// ---------- SQL ----------
export type Tok = { s: string; k?: "kw" | "name" | "val" | "p" | "op" };
/** Split a query into coloured tokens: KEYWORDS blue, "names" pink, 'values' and numbers green. */
export function toks(sql: string): Tok[] {
  const re = /("[^"]*"|'[^']*'|\b(?:SELECT|FROM|WHERE|LIMIT|AND|OR|NOT)\b|\d+|!=|<>|[=*(),;]|\s+|[^\s"',;()=*!<>]+)/g;
  return (sql.match(re) ?? []).map((s): Tok => ({
    s, k: /^(SELECT|FROM|WHERE|LIMIT|AND|OR|NOT)$/.test(s) ? "kw" : s.startsWith('"') ? "name" : s.startsWith("'") || /^\d+$/.test(s) ? "val"
      : /^(=|!=|<>|\*)$/.test(s) ? "op" : "p",
  }));
}
const tokColor = { kw: INK.blue, name: INK.pink, val: INK.green, op: INK.ink, p: INK.ink } as const;

/** A query printed on a card, typed in over `dur` seconds from `at`. `glow` lights given token texts. */
export const Query: React.FC<{ sql: string; t: number; at: number; dur?: number; x?: number; y?: number; size?: number; glow?: string[]; width?: number; until?: number }> = ({ sql, t, at, dur = 1.2, x = 160, y = 180, size = 50, glow = [], width, until = 1e9 }) => {
  const o = span(t, at - 0.1, until);
  if (o <= 0) return null;
  const tk = toks(sql);
  const total = sql.length;
  const shown = Math.floor(total * prog(t, at, dur));
  let n = 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width, opacity: o, background: "#fffdf8", border: `4px solid ${INK.ink}`, borderRadius: 14,
      padding: `${size * 0.45}px ${size * 0.6}px`, boxShadow: `10px 10px 0 ${INK.blue}`, fontFamily: FONT.mono, fontSize: size, fontWeight: 700, whiteSpace: "pre-wrap", fontVariantLigatures: "none" }}>
      {tk.map((k, i) => {
        const start = n; n += k.s.length;
        const vis = k.s.slice(0, Math.max(0, Math.min(k.s.length, shown - start)));
        if (!vis) return null;
        const lit = glow.includes(k.s.trim());
        return <span key={i} style={{ color: tokColor[k.k ?? "p"], background: lit ? INK.yellow : undefined, borderRadius: 6, boxShadow: lit ? `0 0 0 4px ${INK.yellow}` : undefined }}>{vis}</span>;
      })}
      {shown < total && t > at && <span style={{ display: "inline-block", width: size * 0.5, height: size, background: INK.ink, verticalAlign: "-0.15em", opacity: Math.floor(t * 3) % 2 ? 0.8 : 0 }} />}
    </div>
  );
};

// ---------- tables ----------
export type ColKey = keyof Movie;
export type RowState = { hl?: string; dim?: number; mark?: "yes" | "no"; hide?: number };
const W: Record<ColKey, number> = { id: 70, title: 360, year: 120, director: 300, genre: 190, country: 190, minutes: 150 };
/** A printed table of movies. Columns can open/close (cols + colOpen), rows can be highlighted, dimmed, marked or hidden. */
export const Table: React.FC<{
  x: number; y: number; t: number; at: number; cols: ColKey[]; rows?: Movie[]; size?: number;
  colOpen?: (c: ColKey) => number; row?: (i: number) => RowState; colHl?: Partial<Record<ColKey, string>>; until?: number; label?: string; cell?: [number, ColKey] | null;
}> = ({ x, y, t, at, cols, rows = MOVIES.slice(0, 8), size = 30, colOpen = () => 1, row = (): RowState => ({}), colHl = {}, until = 1e9, label, cell }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  const rh = size * 1.75, scale = size / 30;
  const widths = cols.map((c) => W[c] * scale * colOpen(c));
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - prog(t, at, 0.5)) * 30}px)` }}>
      {label && <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: size * 0.9, color: INK.pink, marginBottom: 8 }}>{label}</div>}
      <div style={{ border: `4px solid ${INK.ink}`, borderRadius: 10, overflow: "hidden", background: "#fffdf8", boxShadow: `10px 10px 0 ${INK.yellow}`, display: "inline-block" }}>
        <div style={{ display: "flex", background: INK.blue }}>
          {cols.map((c, k) => (
            <div key={c} style={{ width: widths[k], overflow: "hidden", whiteSpace: "nowrap", padding: widths[k] > 8 ? `0 ${12 * scale}px` : 0, boxSizing: "border-box",
              height: rh, lineHeight: `${rh}px`, fontFamily: FONT.mono, fontWeight: 700, fontSize: size * 0.85, color: "#fff", opacity: Math.min(1, colOpen(c) * 2) }}>{c}</div>
          ))}
        </div>
        {rows.map((m, i) => {
          const s: RowState = row(i);
          const hide = s.hide ?? 0;
          return (
            <div key={m.id} style={{ display: "flex", position: "relative", height: rh * (1 - hide), overflow: "hidden", opacity: 1 - (s.dim ?? 0) * 0.78,
              borderTop: `2px solid ${INK.ink}22`, background: s.hl ? s.hl : undefined }}>
              {cols.map((c, k) => {
                const isCell = cell && cell[0] === i && cell[1] === c;
                return (
                  <div key={c} style={{ width: widths[k], overflow: "hidden", whiteSpace: "nowrap", textOverflow: "clip", boxSizing: "border-box", padding: widths[k] > 8 ? `0 ${12 * scale}px` : 0,
                    height: rh, lineHeight: `${rh}px`, fontFamily: FONT.head, fontWeight: 550, fontSize: size, color: INK.ink,
                    background: colHl[c] ?? undefined, outline: isCell ? `5px solid ${INK.blue}` : undefined, outlineOffset: -5, opacity: Math.min(1, colOpen(c) * 2) }}>{String(m[c])}</div>
                );
              })}
              {s.mark && (
                <div style={{ position: "absolute", right: 10, top: 0, height: rh, lineHeight: `${rh}px`, fontFamily: FONT.head, fontWeight: 900, fontSize: size * 1.1,
                  color: s.mark === "yes" ? INK.green : INK.pink }}>{s.mark === "yes" ? "✓" : "✗"}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- Dee, the database ----------
export const Dee: React.FC<{ x: number; y: number; t: number; at: number; size?: number; mood?: "happy" | "wow" | "think"; until?: number; flip?: boolean }> = ({ x, y, t, at, size = 220, mood = "happy", until = 1e9, flip }) => {
  const o = span(t, at, until, 0.3);
  if (o <= 0) return null;
  const p = pop(t, at, 9);
  const bob = Math.sin((t - at) * 2.4) * 6;
  const blink = (t * 10) % 37 < 1.4 ? 0.15 : 1;
  const w = size, h = size * 1.15;
  return (
    <svg style={{ position: "absolute", left: x, top: y + bob, opacity: o, transform: `scale(${0.4 + 0.6 * p}) scaleX(${flip ? -1 : 1})`, transformOrigin: "50% 100%", overflow: "visible" }} width={w} height={h} viewBox="0 0 200 230">
      <path d="M 20 40 L 20 190 A 80 26 0 0 0 180 190 L 180 40" fill={INK.blue} />
      <path d="M 20 95 A 80 26 0 0 0 180 95 M 20 145 A 80 26 0 0 0 180 145" fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={6} />
      <ellipse cx={100} cy={40} rx={80} ry={26} fill="#5f85ec" />
      <ellipse cx={100} cy={40} rx={80} ry={26} fill="none" stroke={INK.ink} strokeWidth={5} />
      <path d="M 20 40 L 20 190 A 80 26 0 0 0 180 190 L 180 40" fill="none" stroke={INK.ink} strokeWidth={5} />
      <ellipse cx={72} cy={112} rx={13} ry={17 * blink} fill="#fff" stroke={INK.ink} strokeWidth={4} />
      <ellipse cx={128} cy={112} rx={13} ry={17 * blink} fill="#fff" stroke={INK.ink} strokeWidth={4} />
      <circle cx={75} cy={115} r={6 * blink} fill={INK.ink} /><circle cx={131} cy={115} r={6 * blink} fill={INK.ink} />
      {mood === "happy" && <path d="M 78 145 Q 100 165 122 145" fill="none" stroke={INK.ink} strokeWidth={5} strokeLinecap="round" />}
      {mood === "wow" && <ellipse cx={100} cy={152} rx={11} ry={14} fill={INK.ink} />}
      {mood === "think" && <path d="M 82 152 L 118 146" stroke={INK.ink} strokeWidth={5} strokeLinecap="round" />}
      <circle cx={52} cy={140} r={9} fill={INK.pink} opacity={0.75} /><circle cx={148} cy={140} r={9} fill={INK.pink} opacity={0.75} />
    </svg>
  );
};

/** Slides the whole scene in at the start and out at the end; a soft "turn of the page". */
export const SceneFrame: React.FC<{ t: number; total: number; title: string; kicker?: string; children: React.ReactNode }> = ({ t, total, title, kicker = "Week 0 · Querying", children }) => {
  const head = span(t, 0.05, 1.35, 0.3);
  return (
    <Paper>
      <div style={{ position: "absolute", inset: 0, opacity: prog(t, 1.0, 0.4) * (1 - prog(t, total - 0.5, 0.4)) }}>{children}</div>
      {head > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: head }}>
          <Chip bg={INK.yellow}>{kicker}</Chip>
          <Riso size={120} style={{ marginTop: 28, transform: `translateY(${(1 - pop(t, 0.05)) * 40}px)` }}>{title}</Riso>
        </AbsoluteFill>
      )}
    </Paper>
  );
};
