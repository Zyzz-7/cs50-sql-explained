import React from "react";
import { Audio } from "remotion";
import { asset } from "./kit";
import { MOVIES } from "../data/datasets";
import { Chip, Dee, FONT, INK, Note, Query, Riso, SceneFrame, Table, cueFor, prog, span, useT, type ColKey, type Seg } from "./kit";

export const S3: React.FC<{ seg: Seg }> = ({ seg }) => {
  const t = useT();
  const c = cueFor(seg);
  const showMe = c("It means: show me"), simplest = c("Here is the simplest"), loud = c("Read it out loud"), star = c("The star stands for");
  const whole = c("so you get the whole table"), most = c("Most of the time"), one = c("SELECT title FROM movies"), oneCol = c("Now you get one column");
  const two = c("Want two columns?"), order = c("in exactly the order"), details = c("A few small details");
  const dq = c("Column names and table names"), caps = c("The keywords"), semi = c("And the semicolon"), limitW = c("One more word"), lim5 = c("Add LIMIT five");
  const predict = c("Now, a prediction"), reveal = c("Two columns and three rows"), wide = c("decide how wide"), tall = c("LIMIT decides");

  // which query is on the card
  const stage = t < most ? 0 : t < two ? 1 : t < limitW ? 2 : t < predict ? 3 : 4;
  const sqls = [
    'SELECT * FROM "movies";',
    'SELECT "title" FROM "movies";',
    'SELECT "title", "year" FROM "movies";',
    'SELECT "title", "year" FROM "movies" LIMIT 5;',
    'SELECT "title", "director" FROM "movies" LIMIT 3;',
  ];
  const typedAt = [simplest, one - 0.2, two + 0.6, lim5 - 0.3, predict + 0.3];
  const ALL: ColKey[] = ["id", "title", "year", "director", "genre", "country", "minutes"];
  // the table follows the query
  const cols: ColKey[] = stage === 4 ? ["title", "director"] : ALL;
  const open = (k: ColKey) => {
    if (stage === 0) return 1;
    if (stage === 1) return k === "title" ? 1 : 1 - prog(t, oneCol - 0.3, 0.6);
    if (stage === 2 || stage === 3) return k === "title" ? 1 : k === "year" ? prog(t, two + 1.2, 0.6) : 0;
    return 1;
  };
  const rowsShown = stage === 3 ? (i: number) => ({ hide: i >= 5 ? prog(t, lim5 + 0.6, 0.6) : 0 }) : () => ({});
  const tableAt = stage === 4 ? reveal : whole;
  return (
    <SceneFrame t={t} total={seg.total} title="SELECT: choosing columns">
      <Audio src={asset("audio/s3.mp3")} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: span(t, 1.2, simplest - 0.2) }}>
        <Riso size={190} color={INK.blue} shadow={INK.pink}>SELECT</Riso>
        <div style={{ opacity: prog(t, showMe) }}><Note x={760} y={20} t={t} at={showMe} color={INK.pink} size={80} rot={-4}>= “show me”</Note></div>
      </div>

      {sqls.map((s, i) => stage === i && (
        <Query key={i} sql={s} t={t} at={typedAt[i]} dur={i === 0 ? 1.4 : 0.9} x={120} y={120} size={46} glow={
          i === 0 && t > star && t < whole + 1.5 ? ["*"] : i === 3 && t > lim5 ? ["LIMIT", "5"] : i === 4 && t > reveal ? ["\"title\",", "\"director\"", "3"] : []} />
      ))}
      <Note x={980} y={140} t={t} at={loud} until={star} color={INK.ink} size={44}>“select everything from movies”</Note>
      <Note x={470} y={250} t={t} at={star} until={whole + 2} color={INK.pink} size={48} arrow={[-150, -40]}>* = every column</Note>

      {/* details on the query */}
      {stage === 2 && <>
        <Note x={420} y={250} t={t} at={dq} until={caps} color={INK.pink} size={46} arrow={[-60, -40]}>"double quotes" = a name</Note>
        <Note x={130} y={250} t={t} at={caps} until={semi} color={INK.blue} size={46} arrow={[20, -45]}>KEYWORDS in capitals: easier to read</Note>
        <Note x={1000} y={250} t={t} at={semi} until={limitW} color={INK.green} size={46} arrow={[0, -45]}>; = that's my whole question</Note>
        <Note x={1000} y={330} t={t} at={order} until={details} color={INK.blue} size={46}>in the order you asked</Note>
      </>}

      <Table x={120} y={stage === 2 || stage === 3 ? 360 : 320} t={t} at={tableAt} until={stage === 4 && t < reveal ? reveal : seg.total} cols={cols} colOpen={open}
        rows={stage === 4 ? MOVIES.slice(0, 3) : MOVIES.slice(0, 8)} row={rowsShown} size={stage === 0 ? 27 : stage === 4 ? 40 : 36} />
      {stage === 0 && t > whole + 0.6 && <div style={{ position: "absolute", left: 120, top: 860, opacity: prog(t, whole + 0.6) }}><Chip bg={INK.pink}>…all 26 rows, all 7 columns</Chip></div>}
      {stage === 3 && <div style={{ position: "absolute", left: 1350, top: 520, opacity: prog(t, lim5 + 0.8) }}>
        <Riso size={60} color={INK.ink} shadow={INK.yellow}>first 5 rows</Riso>
      </div>}

      {/* the prediction */}
      {stage === 4 && t < reveal && (
        <div style={{ position: "absolute", left: 120, top: 330, width: 900, height: 420, border: `5px dashed ${INK.soft}`, borderRadius: 18, display: "flex",
          alignItems: "center", justifyContent: "center", opacity: prog(t, predict + 0.8) }}>
          <Riso size={200} color={INK.yellow} shadow={INK.pink}>?</Riso>
        </div>
      )}
      <Dee x={1450} y={560} t={t} at={predict} until={seg.total} size={240} mood={t > reveal ? "happy" : "think"} />
      {stage === 4 && <>
        <Note x={260} y={640} t={t} at={wide} color={INK.pink} size={52} arrow={[60, -60]}>columns you name → how wide</Note>
        <Note x={1070} y={420} t={t} at={tall} color={INK.blue} size={52} arrow={[-40, 10]}>LIMIT → how tall</Note>
      </>}
      <div style={{ position: "absolute", left: 1350, top: 300, opacity: span(t, reveal, seg.total) }}>
        <div style={{ fontFamily: FONT.mono, fontWeight: 800, fontSize: 60, color: INK.ink }}>2 × 3</div>
      </div>
    </SceneFrame>
  );
};
