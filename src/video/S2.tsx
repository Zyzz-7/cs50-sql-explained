import React from "react";
import { Audio } from "remotion";
import { asset } from "./kit";
import { Chip, Dee, FONT, INK, Note, Riso, SceneFrame, cueFor, pop, prog, span, useT, type Seg } from "./kit";

const Tag: React.FC<{ x: number; y: number; t: number; at: number; until: number; color: string; rot?: number; children: React.ReactNode; ring?: boolean }> = ({ x, y, t, at, until, color, rot = 0, children, ring }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `rotate(${rot}deg) scale(${0.5 + 0.5 * pop(t, at)})` }}>
      <div style={{ background: color, mixBlendMode: "multiply", padding: "16px 30px", borderRadius: 12, fontFamily: FONT.head, fontWeight: 800, fontSize: 48, color: INK.ink,
        outline: ring ? `6px solid ${INK.ink}` : undefined, outlineOffset: 8 }}>{children}</div>
    </div>
  );
};

type Line = { at: number; typeAt?: number; prompt?: string; text: string; out?: boolean; dur?: number };
const Terminal: React.FC<{ t: number; at: number; until: number; lines: Line[] }> = ({ t, at, until, lines }) => {
  const o = span(t, at, until);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 160, top: 250, width: 1080, height: 560, opacity: o, background: INK.ink, borderRadius: 20, boxShadow: `14px 14px 0 ${INK.pink}`,
      transform: `translateY(${(1 - pop(t, at)) * 50}px)`, overflow: "hidden" }}>
      <div style={{ height: 48, background: "#2d2a35", display: "flex", alignItems: "center", gap: 12, paddingLeft: 20 }}>
        {[INK.pink, INK.yellow, INK.green].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        <span style={{ fontFamily: FONT.mono, color: "#aaa", fontSize: 22, marginLeft: 16 }}>terminal</span>
      </div>
      <div style={{ padding: "26px 34px", fontFamily: FONT.mono, fontSize: 40, lineHeight: 1.55, color: "#f2efe8" }}>
        {lines.filter((l) => t >= l.at).map((l, i) => {
          const n = l.out ? l.text.length : Math.floor(l.text.length * prog(t, l.typeAt ?? l.at, l.dur ?? 0.9));
          return (
            <div key={i} style={{ whiteSpace: "pre", color: l.out ? "#bdb8c9" : "#f2efe8" }}>
              {l.prompt && <span style={{ color: l.prompt.startsWith("sqlite") ? INK.yellow : INK.green }}>{l.prompt}</span>}
              {l.text.slice(0, n)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const S2: React.FC<{ seg: Seg }> = ({ seg }) => {
  const t = useT();
  const c = cueFor(seg);
  const prog1 = c("a program that looks after it"), dbms = c("database management system"), many = c("There are lots of them");
  const pg = c("PostgreSQL"), my = c("MySQL"), or = c("Oracle"), lite = c("the one we'll use"), phone = c("inside your phone");
  const lang = c("Second, you need a language"), short = c("short for"), spell = c("Some people spell"), seq = c("Some people say sequel");
  const jobs = c("four big jobs"), cr = c("create it"), rd = c("read it"), up = c("update it"), de = c("delete it"), week = c("This week is all about reading");
  const query = c("is called a query"), term = c("Here's how a session starts"), type = c("type sqlite three"), file = c("movies dot D B");
  const prompt = c("The prompt changes"), listening = c("I'm listening"), dot = c("Two helpful commands"), tables = c("Dot tables lists"), quit = c("Dot quit closes"), yours = c("Now open the database");
  const crud: [string, number, string][] = [["Create", cr, INK.green], ["Read", rd, INK.yellow], ["Update", up, INK.blue + "99"], ["Delete", de, INK.pink]];
  return (
    <SceneFrame t={t} total={seg.total} title="Talking to a database">
      <Audio src={asset("audio/s2.mp3")} />
      {/* the DBMS */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: span(t, prog1, lang) }}>
        <Riso size={72} color={INK.ink} shadow={INK.yellow}>
          {"Database Management System".split(" ").map((w, i) => (
            <span key={w} style={{ opacity: prog(t, dbms + i * 0.25, 0.3), marginRight: 26 }}><span style={{ color: INK.blue }}>{w[0]}</span>{w.slice(1)}</span>
          ))}
        </Riso>
        <div style={{ marginTop: 10, opacity: prog(t, dbms + 1) }}><Chip bg={INK.pink}>DBMS</Chip></div>
      </div>
      <Tag x={220} y={520} t={t} at={pg} until={lang} color={INK.blue + "66"} rot={-4}>PostgreSQL</Tag>
      <Tag x={700} y={600} t={t} at={my} until={lang} color={INK.green + "77"} rot={3}>MySQL</Tag>
      <Tag x={1110} y={510} t={t} at={or} until={lang} color={INK.pink + "88"} rot={-2}>Oracle</Tag>
      <Tag x={1450} y={640} t={t} at={lite} until={lang} color={INK.yellow} rot={4} ring={t > lite + 0.4}>SQLite</Tag>
      <Note x={1380} y={820} t={t} at={phone} until={lang} color={INK.blue} size={44}>already in your phone!</Note>
      <Dee x={150} y={760} t={t} at={many} until={lang} size={170} mood="happy" />

      {/* the language */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", opacity: span(t, lang, jobs) }}>
        <Riso size={210} color={INK.blue} shadow={INK.pink}>SQL</Riso>
        <div style={{ fontFamily: FONT.head, fontWeight: 700, fontSize: 60, color: INK.ink, opacity: prog(t, short) }}>
          <b style={{ color: INK.pink }}>S</b>tructured <b style={{ color: INK.pink }}>Q</b>uery <b style={{ color: INK.pink }}>L</b>anguage
        </div>
      </div>
      <Tag x={420} y={700} t={t} at={spell} until={jobs} color={INK.yellow} rot={-3}>“S · Q · L”</Tag>
      <Tag x={1150} y={720} t={t} at={seq} until={jobs} color={INK.green + "77"} rot={3}>“sequel”</Tag>
      <Note x={880} y={860} t={t} at={seq + 0.6} until={jobs} color={INK.ink} size={42}>both fine</Note>

      {/* CRUD */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", opacity: span(t, jobs, term) }}>
        <Riso size={64} color={INK.ink} shadow={INK.yellow}>Four jobs</Riso>
      </div>
      {crud.map(([w, at, col], i) => {
        const o = span(t, at, term);
        const focus = t > week ? (w === "Read" ? 1 : 0.25) : 1;
        return o > 0 && (
          <div key={w} style={{ position: "absolute", left: 170 + i * 410, top: 360 - (w === "Read" && t > week ? 40 * prog(t, week) : 0), width: 360, height: 300,
            opacity: o * focus, background: "#fffdf8", border: `4px solid ${INK.ink}`, borderRadius: 18, boxShadow: `12px 12px 0 ${col}`,
            transform: `scale(${0.6 + 0.4 * pop(t, at)})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Riso size={68} color={INK.ink} shadow={col}>{w}</Riso>
          </div>
        );
      })}
      <Note x={720} y={730} t={t} at={week + 0.3} until={term} color={INK.pink} size={50}>this week: reading</Note>
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, textAlign: "center", opacity: span(t, query, term) }}>
        <Chip bg={INK.yellow} style={{ fontSize: 38 }}>query = a question that reads data</Chip>
      </div>

      {/* the session */}
      <Terminal t={t} at={term} until={seg.total} lines={[
        { at: type, prompt: "$ ", text: "sqlite3 movies.db", dur: Math.max(0.6, file - type + 0.6) },
        { at: prompt, typeAt: tables, prompt: "sqlite> ", text: ".tables", dur: 0.5 },
        { at: tables + 0.8, text: "movies", out: true },
        { at: tables + 1.0, typeAt: quit, prompt: "sqlite> ", text: ".quit", dur: 0.5 },
        { at: quit + 0.9, prompt: "$ ", text: "", out: true },
      ]} />
      <Note x={1290} y={330} t={t} at={prompt + 0.2} until={dot} color={INK.blue} arrow={[-240, 150]}>“I'm listening”</Note>
      <Note x={1290} y={330} t={t} at={dot} until={seg.total} color={INK.pink} size={44}>dot commands =</Note>
      <Note x={1290} y={390} t={t} at={dot + 0.4} until={seg.total} color={INK.pink} size={44}>SQLite's shortcuts,</Note>
      <Note x={1290} y={450} t={t} at={dot + 0.8} until={seg.total} color={INK.pink} size={44}>not SQL</Note>
      <Dee x={1420} y={600} t={t} at={listening} until={seg.total} size={220} mood={t > yours ? "happy" : "think"} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", opacity: span(t, yours, seg.total) }}>
        <Chip bg={INK.yellow} style={{ fontSize: 40 }}>your turn ↓</Chip>
      </div>
    </SceneFrame>
  );
};
