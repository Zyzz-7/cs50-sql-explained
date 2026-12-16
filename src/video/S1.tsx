import React from "react";
import { Audio } from "remotion";
import { asset } from "./kit";
import { MOVIES } from "../data/datasets";
import { Chip, Dee, INK, FONT, Note, Riso, SceneFrame, Table, cueFor, pop, prog, span, useT, type Seg } from "./kit";

const Bubble: React.FC<{ x: number; y: number; t: number; at: number; until: number; color: string; children: React.ReactNode; tail?: "l" | "r" }> = ({ x, y, t, at, until, color, children, tail = "l" }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * pop(t, at)})`, transformOrigin: tail === "l" ? "0 100%" : "100% 100%" }}>
      <div style={{ background: color, mixBlendMode: "multiply", borderRadius: 34, padding: "22px 34px", fontFamily: FONT.head, fontWeight: 700, fontSize: 42, color: INK.ink, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

const Phone: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 210, top: 250, width: 300, height: 600, borderRadius: 48, border: `8px solid ${INK.ink}`, background: "#fffdf8", opacity: o,
      boxShadow: `14px 14px 0 ${INK.blue}`, transform: `translateY(${(1 - pop(t, at)) * 60}px)` }}>
      <div style={{ width: 90, height: 12, borderRadius: 8, background: INK.ink, margin: "22px auto" }} />
      {[0, 1, 2, 3].map((k) => <div key={k} style={{ margin: "26px 30px", height: 70, borderRadius: 16, background: [INK.pink, INK.yellow, INK.blue, INK.green][k], opacity: 0.55 }} />)}
    </div>
  );
};

const ReasonCard: React.FC<{ x: number; t: number; at: number; until: number; title: string; color: string; children: React.ReactNode }> = ({ x, t, at, until, title, color, children }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: 300, width: 500, height: 470, background: "#fffdf8", border: `4px solid ${INK.ink}`, borderRadius: 18,
      boxShadow: `12px 12px 0 ${color}`, opacity: o, transform: `translateY(${(1 - pop(t, at)) * 50}px)`, padding: 34, boxSizing: "border-box" }}>
      <Riso size={64} color={INK.ink} shadow={color}>{title}</Riso>
      <div style={{ marginTop: 26 }}>{children}</div>
    </div>
  );
};

export const S1: React.FC<{ seg: Seg }> = ({ seg }) => {
  const t = useT();
  const c = cueFor(seg);
  const q1 = c("Which songs"), q2 = c("Which messages"), q3 = c("Which movies"), ans = c("The answers live");
  const simplest = c("At its simplest"), sheet = c("You already know");
  const rowAt = c("Each row is one thing"), colAt = c("Each column is one fact"), cellAt = c("where a row meets");
  const tables = c("A database keeps its data"), why = c("So why not"), scale = c("Scale:"), upd = c("Updates:"), speed = c("And speed:");
  const ours = c("Throughout this part"), check = c("Quick check"), after = c("Rows are things");
  const small = MOVIES.slice(0, 6);
  const count = Math.round(interpolateLog(t, scale + 0.3, scale + 2.2, 26, 1_000_000_000));
  return (
    <SceneFrame t={t} total={seg.total} title="What is a database?">
      <Audio src={asset("audio/s1.mp3")} />
      {/* questions apps ask */}
      <Phone t={t} at={c("Every app") - 0.2} until={simplest} />
      <Bubble x={580} y={260} t={t} at={q1} until={simplest} color={INK.pink}>Which songs did I like?</Bubble>
      <Bubble x={640} y={420} t={t} at={q2} until={simplest} color={INK.yellow}>Which messages haven't I read?</Bubble>
      <Bubble x={580} y={580} t={t} at={q3} until={simplest} color={INK.blue + "88"}>Which movies came out in 2001?</Bubble>
      <Dee x={1450} y={560} t={t} at={ans} until={simplest} size={260} mood="wow" />
      <Note x={1380} y={470} t={t} at={ans + 0.3} until={simplest} color={INK.blue}>a database!</Note>

      {/* the idea */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: span(t, simplest, sheet - 0.3) }}>
        <Riso size={88} color={INK.ink} shadow={INK.yellow}>organize information</Riso>
        <Riso size={88} color={INK.blue} shadow={INK.pink} style={{ marginTop: 14 }}>so you can ask it questions</Riso>
      </div>

      {/* rows, columns, values */}
      <Table x={190} y={290} t={t} at={sheet} until={why} cols={["title", "year", "director"]} rows={small} size={44}
        row={(i) => ({ hl: t >= rowAt && t < colAt && i === 2 ? INK.yellow + "cc" : undefined })}
        colHl={t >= colAt && t < cellAt ? { year: INK.pink + "66" } : {}}
        cell={t >= cellAt && t < why ? [2, "director"] : null} label={t >= tables ? '"movies"' : undefined} />
      <Note x={1420} y={470} t={t} at={rowAt + 0.1} until={colAt} color={INK.ink} size={54} arrow={[-90, 40]}>one row = one movie</Note>
      <Note x={700} y={170} t={t} at={colAt + 0.1} until={cellAt} color={INK.pink} size={54} arrow={[40, 110]}>one column = one fact</Note>
      <Note x={1420} y={640} t={t} at={cellAt + 0.1} until={why} color={INK.blue} size={54} arrow={[-110, -60]}>one value</Note>
      <Note x={420} y={215} t={t} at={tables} until={why} color={INK.ink} size={50}>← a whole table</Note>

      {/* why not a spreadsheet */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", opacity: span(t, why, ours) }}>
        <Riso size={70} color={INK.ink} shadow={INK.yellow}>Why not just a spreadsheet?</Riso>
      </div>
      <ReasonCard x={150} t={t} at={scale} until={ours} title="Scale" color={INK.pink}>
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 54, color: INK.ink }}>{count.toLocaleString("en-US")}</div>
        <div style={{ fontFamily: FONT.head, fontSize: 34, color: INK.soft, marginTop: 6 }}>rows, and counting</div>
      </ReasonCard>
      <ReasonCard x={710} t={t} at={upd} until={ours} title="Updates" color={INK.yellow}>
        <div style={{ position: "relative", height: 220 }}>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const a = (t - upd) * 1.6 + k * 1.3;
            return <div key={k} style={{ position: "absolute", left: 40 + ((k * 67) % 330) + Math.sin(a) * 30, top: 20 + ((k * 41) % 160) + Math.cos(a * 1.2) * 20,
              width: 30, height: 38, clipPath: "polygon(0 0, 100% 62%, 52% 64%, 34% 100%)", background: [INK.pink, INK.blue, INK.green][k % 3] }} />;
          })}
        </div>
        <div style={{ fontFamily: FONT.head, fontSize: 34, color: INK.soft }}>many people at once</div>
      </ReasonCard>
      <ReasonCard x={1270} t={t} at={speed} until={ours} title="Speed" color={INK.green}>
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 54, color: INK.ink }}>{t > speed + 0.8 ? "found ✓" : "searching…"}</div>
        <div style={{ fontFamily: FONT.head, fontSize: 34, color: INK.soft, marginTop: 6 }}>in a blink</div>
      </ReasonCard>

      {/* our table */}
      <Table x={150} y={190} t={t} at={ours} until={seg.total} cols={["id", "title", "year", "director", "genre", "country"]} rows={MOVIES.slice(0, 9)} size={30} label='"movies"' />
      <div style={{ position: "absolute", left: 1560, top: 210, opacity: prog(t, ours + 1.2) }}><Chip bg={INK.pink}>26 rows</Chip></div>
      <Dee x={1560} y={640} t={t} at={check - 0.2} until={seg.total} size={220} mood={t > after ? "happy" : "think"} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 850, textAlign: "center", opacity: span(t, after, seg.total) }}>
        <Riso size={62} color={INK.ink} shadow={INK.yellow}>rows = things · columns = facts</Riso>
      </div>
    </SceneFrame>
  );
};

function interpolateLog(t: number, a: number, b: number, from: number, to: number) {
  const p = prog(t, a, b - a);
  return Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * p);
}
