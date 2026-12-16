import React from "react";
import { Audio } from "remotion";
import { asset } from "./kit";
import { MOVIES } from "../data/datasets";
import { Chip, Dee, FONT, INK, Note, Query, Riso, SceneFrame, Table, cueFor, pop, prog, span, useT, type Seg } from "./kit";

const by = (ids: number[]) => ids.map((id) => MOVIES.find((m) => m.id === id)!);

export const S4: React.FC<{ seg: Seg }> = ({ seg }) => {
  const t = useT();
  const c = cueFor(seg);
  const intro = c("SELECT chooses which columns"), whereRows = c("WHERE chooses which rows"), y2001 = c("Say you only want"), walks = c("SQL walks down");
  const survive = c("Two movies survive"), num = c("A number can go in"), text = c("Text needs single quotes"), habit = c("Double quotes for the names");
  const opp = c("Want the opposite?"), ltgt = c("You might also see"), notW = c("put the word NOT"), comb = c("You can also combine");
  const andW = c("AND means both"), orW = c("OR means at least one"), mix = c("Mixing AND with OR"), first = c("SQL handles the AND parts first"), paren = c("put parentheses");
  const turn = c("Your turn"), after = c("Every row that passes");

  // the 2001 walk
  const walkRows = by([2, 1, 11, 7, 18, 17, 15, 6]);
  const step = Math.max(0, (survive - walks - 0.5) / walkRows.length);
  const visited = (i: number) => t >= walks + 0.3 + i * step;
  const keep = (m: typeof MOVIES[number]) => m.year === 2001;
  // AND / OR examples
  const andRows = by([1, 6, 3, 18, 26, 5]);
  const orRows = by([11, 15, 1, 13, 16, 22]);
  return (
    <SceneFrame t={t} total={seg.total} title="WHERE: choosing rows">
      <Audio src={asset("audio/s4.mp3")} />
      {/* columns vs rows */}
      <div style={{ opacity: span(t, intro, y2001) }}>
        <Table x={420} y={250} t={t} at={intro} cols={["title", "year", "director"]} rows={MOVIES.slice(0, 6)} size={32}
          colHl={t < whereRows ? { title: INK.pink + "55", director: INK.pink + "55" } : {}}
          row={(i) => ({ hl: t >= whereRows && (i === 1 || i === 4) ? INK.yellow + "cc" : undefined })} />
        <Note x={1330} y={330} t={t} at={intro} until={whereRows} color={INK.pink} size={54}>SELECT → columns</Note>
        <Note x={1330} y={440} t={t} at={whereRows} color={INK.ink} size={54}>WHERE → rows</Note>
      </div>

      {/* walking the table for 2001 */}
      <Query sql={'SELECT "title" FROM "movies"\nWHERE "year" = 2001;'} t={t} at={y2001 + 0.3} dur={1.6} x={120} y={110} size={44} until={num}
        glow={t > walks && t < survive ? ['"year"', "2001"] : []} />
      <Table x={120} y={340} t={t} at={walks - 0.2} until={num} cols={["title", "year"]} rows={walkRows} size={30}
        row={(i) => {
          const m = walkRows[i];
          if (!visited(i)) return {};
          const yes = keep(m);
          const gone = t > survive ? prog(t, survive, 0.6) : 0;
          return { mark: yes ? "yes" : "no", dim: yes ? 0 : 0.7, hl: yes ? INK.yellow + "aa" : undefined, hide: yes ? 0 : gone };
        }} />
      {t > walks && t < num && (() => {
        const i = Math.min(walkRows.length - 1, Math.max(0, Math.floor((t - walks - 0.3) / step)));
        return t < survive ? <Note x={760} y={400 + i * 52.5} t={t} at={walks} color={INK.blue} size={46}>is "year" 2001?</Note> : null;
      })()}
      <Note x={760} y={420} t={t} at={survive} until={num} color={INK.green} size={58}>2 rows survive</Note>
      <Dee x={1450} y={560} t={t} at={walks} until={num} size={220} mood={t > survive ? "wow" : "think"} />

      {/* quotes */}
      <Query sql={`SELECT "title" FROM "movies"\nWHERE "director" = 'Hayao Miyazaki';`} t={t} at={text - 0.1} dur={1.4} x={120} y={150} size={44} until={opp}
        glow={t > habit ? ['"director"', "'Hayao Miyazaki'"] : []} />
      <Table x={120} y={400} t={t} at={text + 1.6} until={habit} cols={["title", "director"]} rows={by([1, 2, 3, 4])} size={34} />
      <Note x={1000} y={470} t={t} at={text + 2.0} until={habit} color={INK.green} size={50}>4 rows survive</Note>
      <div style={{ position: "absolute", left: 120, top: 420, opacity: span(t, num, text) }}><Chip bg={INK.green + "55"} style={{ fontSize: 40 }}>numbers: as they are → 2001</Chip></div>
      <div style={{ position: "absolute", left: 160, top: 430, opacity: span(t, habit, opp), display: "flex", gap: 60 }}>
        <div style={{ background: "#fffdf8", border: `4px solid ${INK.ink}`, borderRadius: 16, padding: 30, boxShadow: `10px 10px 0 ${INK.pink}`, transform: `scale(${pop(t, habit)})` }}>
          <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 64, color: INK.pink }}>"director"</div>
          <div style={{ fontFamily: FONT.head, fontWeight: 700, fontSize: 40 }}>double quotes = a name</div>
        </div>
        <div style={{ background: "#fffdf8", border: `4px solid ${INK.ink}`, borderRadius: 16, padding: 30, boxShadow: `10px 10px 0 ${INK.green}`, transform: `scale(${pop(t, habit + 0.5)})` }}>
          <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 64, color: INK.green }}>'Hayao Miyazaki'</div>
          <div style={{ fontFamily: FONT.head, fontWeight: 700, fontSize: 40 }}>single quotes = a value</div>
        </div>
      </div>

      {/* not equal */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", opacity: span(t, opp, comb) }}>
        <Riso size={72} color={INK.ink} shadow={INK.yellow}>not equal</Riso>
        <div style={{ display: "flex", justifyContent: "center", gap: 70, marginTop: 50, fontFamily: FONT.mono, fontWeight: 800, fontSize: 110 }}>
          <span style={{ opacity: prog(t, opp + 0.6), color: INK.pink }}>!=</span>
          <span style={{ opacity: prog(t, ltgt + 0.3), color: INK.pink }}>&lt;&gt;</span>
          <span style={{ opacity: prog(t, notW), color: INK.blue }}>NOT</span>
        </div>
        <div style={{ marginTop: 50, fontFamily: FONT.mono, fontWeight: 700, fontSize: 40, color: INK.ink, opacity: prog(t, notW + 0.5) }}>
          <span style={{ color: INK.blue }}>WHERE NOT</span> <span style={{ color: INK.pink }}>"country"</span> = <span style={{ color: INK.green }}>'USA'</span>
        </div>
      </div>

      {/* AND */}
      <Query sql={`WHERE "genre" = 'Animation' AND "country" = 'Japan'`} t={t} at={andW} dur={1.2} x={120} y={130} size={40} until={orW} glow={t > andW + 1.5 ? ["AND"] : []} />
      <Table x={120} y={300} t={t} at={andW + 0.4} until={orW} cols={["title", "genre", "country"]} rows={andRows} size={30}
        row={(i) => { const m = andRows[i]; const yes = m.genre === "Animation" && m.country === "Japan"; return t > andW + 1.8 ? { mark: yes ? "yes" : "no", dim: yes ? 0 : 0.6, hl: yes ? INK.yellow + "aa" : undefined } : {}; }} />
      <Note x={1220} y={420} t={t} at={andW + 1.8} until={orW} color={INK.blue} size={54}>AND: both true</Note>
      {/* OR */}
      <Query sql={`WHERE "director" = 'Christopher Nolan'\n   OR "director" = 'Steven Spielberg'`} t={t} at={orW} dur={1.3} x={120} y={110} size={40} until={mix} glow={t > orW + 1.5 ? ["OR"] : []} />
      <Table x={120} y={340} t={t} at={orW + 0.4} until={mix} cols={["title", "director"]} rows={orRows} size={30}
        row={(i) => { const m = orRows[i]; const yes = m.director === "Christopher Nolan" || m.director === "Steven Spielberg"; return t > orW + 1.8 ? { mark: yes ? "yes" : "no", dim: yes ? 0 : 0.6, hl: yes ? INK.yellow + "aa" : undefined } : {}; }} />
      <Note x={1220} y={420} t={t} at={orW + 1.8} until={mix} color={INK.blue} size={54}>OR: at least one</Note>

      {/* AND before OR */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 180, textAlign: "center", opacity: span(t, mix, turn) }}>
        <Riso size={66} color={INK.ink} shadow={INK.pink}>AND goes first</Riso>
        <div style={{ fontFamily: FONT.hand, fontWeight: 700, fontSize: 52, color: INK.blue, marginTop: 8, opacity: prog(t, first + 0.5) }}>like × before +</div>
      </div>
      <Query sql={`WHERE "genre" = 'Animation' AND "country" = 'Japan'\n   OR "country" = 'France'`} t={t} at={mix + 0.4} dur={1.2} x={160} y={380} size={40} until={paren - 0.7} glow={t > first ? ["AND"] : []} />
      <Note x={180} y={600} t={t} at={first + 0.8} until={paren - 0.7} color={INK.blue} size={54}>SQL reads it as: (Animation AND Japan) OR France</Note>
      <Note x={180} y={690} t={t} at={first + 2.6} until={paren - 0.7} color={INK.pink} size={54}>→ so Amélie sneaks in, and it isn't even animated!</Note>
      <Query sql={`WHERE "genre" = 'Animation'\n  AND ("country" = 'Japan' OR "country" = 'France')`} t={t} at={paren - 0.6} dur={1.6} x={160} y={460} size={40} until={turn}
        glow={t > paren + 0.6 ? ["(", ")"] : []} />
      <Note x={980} y={700} t={t} at={paren + 1.2} until={turn} color={INK.pink} size={50}>parentheses: do this part first</Note>

      {/* your turn */}
      <Query sql={`SELECT "title" FROM "movies"\nWHERE "country" = 'Japan'\n  AND NOT "director" = 'Hayao Miyazaki';`} t={t} at={turn - 0.2} dur={1.2} x={120} y={140} size={42} until={seg.total} />
      <Dee x={1450} y={560} t={t} at={turn} until={seg.total} size={240} mood={t > after ? "happy" : "think"} />
      <div style={{ position: "absolute", left: 120, top: 560, opacity: span(t, after, seg.total) }}>
        <Riso size={70} color={INK.ink} shadow={INK.yellow}>passes the test → stays</Riso>
        <Riso size={70} color={INK.ink} shadow={INK.pink} style={{ marginTop: 16 }}>fails the test → gone</Riso>
      </div>
    </SceneFrame>
  );
};
