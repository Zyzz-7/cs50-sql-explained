import React, { useState } from "react";
import { MOVIES, type Movie } from "./data/datasets";
import { Sandbox, type Task } from "./components/Sandbox";
import { Choice, DataTable, DeeIcon, Sql, award, isDone } from "./ui";

const res = (cols: (keyof Movie)[], rows: Movie[]) => ({ columns: cols as string[], rows: rows.map((m) => cols.map((c) => m[c])) });

// ---------------- in-video: anatomy of a table ----------------
export const Anatomy: React.FC<{ done: () => void }> = ({ done }) => {
  const rows = MOVIES.slice(0, 4);
  const cols: (keyof Movie)[] = ["title", "year", "director"];
  const asks = [
    { k: "row", q: "Click one whole row: everything we know about one movie.", ok: "Yes: a row is one thing, here one movie." },
    { k: "col", q: "Now click a column heading: one kind of fact, for every movie.", ok: "Right: a column is one fact, for every row." },
    { k: "val", q: "Last one: click a single value, like the year My Neighbor Totoro came out.", ok: "That's a value: where one row meets one column." },
  ] as const;
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [mark, setMark] = useState<{ r?: number; c?: number }>({});
  const hit = (kind: "row" | "col" | "val", r?: number, c?: number) => {
    if (step >= asks.length) return;
    if (kind === asks[step].k || (asks[step].k === "row" && kind === "val")) {
      setMark({ r: asks[step].k === "col" ? undefined : r, c: asks[step].k === "row" ? undefined : c });
      setMsg(asks[step].ok);
      if (step === asks.length - 1) award("w0p1-anatomy", 20);
      setStep(step + 1);
    } else setMsg(asks[step].k === "col" ? "That's a cell inside the table. A column heading is in the blue bar at the top." : "That's a heading. Try a cell in the white part.");
  };
  return (
    <div className="stack">
      <h2 className="riso ink">Rows, columns, values</h2>
      <div style={{ fontSize: "1.1875rem", fontWeight: 700 }}>{step < asks.length ? asks[step].q : "All three. Nice."}</div>
      <div className="scroll">
        <table className="data" style={{ fontSize: "1.0625rem" }}>
          <thead><tr>{cols.map((c, j) => <th key={c} className={mark.c === j && mark.r === undefined ? "hit" : ""} style={{ cursor: "pointer" }} onClick={() => hit("col", undefined, j)}>{c}</th>)}</tr></thead>
          <tbody>{rows.map((m, i) => (
            <tr key={m.id} className={mark.r === i && mark.c === undefined ? "sel" : ""}>
              {cols.map((c, j) => <td key={c} className={mark.r === i && mark.c === j ? "hit" : ""} style={{ cursor: "pointer" }}
                onClick={() => hit(step === 0 ? "row" : "val", i, j)}>{String(m[c])}</td>)}
            </tr>))}</tbody>
        </table>
      </div>
      {msg && <div className={step > 0 && msg === asks[step - 1]?.ok ? "ok" : "err"}>{msg}</div>}
      {step >= asks.length && <button className="primary" onClick={done}>Keep watching ▶</button>}
    </div>
  );
};

// ---------------- in-video: predict the shape ----------------
export const Shape: React.FC<{ done: () => void }> = ({ done }) => {
  const [cols, setCols] = useState<number | null>(null);
  const [rows, setRows] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const ok = cols === 2 && rows === 3;
  return (
    <div className="stack">
      <Sql>{'SELECT "title", "director" FROM "movies" LIMIT 3;'}</Sql>
      <div style={{ fontWeight: 700, fontSize: "1.1875rem" }}>What shape comes back?</div>
      <div className="row"><b style={{ width: 110 }}>Columns:</b>{[1, 2, 3, 7].map((n) => <button key={n} className={cols === n ? "yes" : ""} onClick={() => { setCols(n); setChecked(false); }}>{n}</button>)}</div>
      <div className="row"><b style={{ width: 110 }}>Rows:</b>{[1, 3, 5, 26].map((n) => <button key={n} className={rows === n ? "yes" : ""} onClick={() => { setRows(n); setChecked(false); }}>{n}</button>)}</div>
      <div className="row"><button className="primary" disabled={cols === null || rows === null} onClick={() => { setChecked(true); if (cols === 2 && rows === 3) award("w0p1-shape", 20); }}>Check</button></div>
      {checked && (ok ? <div className="ok"><b>Exactly.</b> You named 2 columns, and LIMIT 3 keeps 3 rows. Let's see it.</div>
        : <div className="err">{cols !== 2 ? "Count the names between SELECT and FROM: those are your columns. " : ""}{rows !== 3 ? "LIMIT sets the number of rows." : ""}</div>)}
      {checked && ok && <button className="primary" onClick={done}>See the answer ▶</button>}
    </div>
  );
};

// ---------------- which rows survive? ----------------
type Round = { sql: string; rows: Movie[]; cols: (keyof Movie)[]; keep: (m: Movie) => boolean; why: string };
const by = (ids: number[]) => ids.map((id) => MOVIES.find((m) => m.id === id)!);
export const ROUNDS: Round[] = [
  { sql: `SELECT "title" FROM "movies"\nWHERE "country" = 'Japan'\n  AND NOT "director" = 'Hayao Miyazaki';`, rows: by([1, 5, 6, 3, 17, 4]), cols: ["title", "director", "country"],
    keep: (m) => m.country === "Japan" && m.director !== "Hayao Miyazaki", why: "Both parts must be true: from Japan, and not by Miyazaki. Only Your Name passes both." },
  { sql: `SELECT "title" FROM "movies"\nWHERE "genre" = 'Sci-Fi' OR "year" = 2001;`, rows: by([11, 18, 13, 19, 7, 1]), cols: ["title", "year", "genre"],
    keep: (m) => m.genre === "Sci-Fi" || m.year === 2001, why: "OR needs just one: every Sci-Fi movie, plus anything from 2001 whatever its genre." },
  { sql: `SELECT "title" FROM "movies"\nWHERE "genre" = 'Animation' AND "country" = 'Japan'\n   OR "country" = 'France';`, rows: by([1, 18, 26, 6, 24, 5]), cols: ["title", "genre", "country"],
    keep: (m) => (m.genre === "Animation" && m.country === "Japan") || m.country === "France",
    why: "AND goes first: (Animation AND Japan) OR France. So Amélie sneaks in although it isn't animated! Parentheses around the OR would have kept it out." },
  { sql: `SELECT "title" FROM "movies"\nWHERE "genre" = 'Animation'\n  AND ("country" = 'Japan' OR "country" = 'France');`, rows: by([1, 18, 26, 6, 24, 5]), cols: ["title", "genre", "country"],
    keep: (m) => m.genre === "Animation" && (m.country === "Japan" || m.country === "France"), why: "Now the parentheses run first: animated, and from Japan or France. Amélie stays out." },
];

export const Survivors: React.FC<{ rounds?: Round[]; done?: () => void; id: string; doneLabel?: string }> = ({ rounds = ROUNDS, done, id, doneLabel = "Continue ▶" }) => {
  const [k, setK] = useState(0);
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const r = rounds[k];
  if (!r) return (
    <div className="stack" style={{ textAlign: "center" }}>
      <div><DeeIcon size={90} mood="wow" /></div>
      <h2 className="riso">{score} / {rounds.length} rounds perfect</h2>
      {done && <div><button className="primary" autoFocus onClick={done}>{doneLabel}</button></div>}
      <div><button onClick={() => { setK(0); setScore(0); setSel([]); setChecked(false); }}>Play again</button></div>
    </div>
  );
  const correct = r.rows.map((m, i) => (r.keep(m) ? i : -1)).filter((i) => i >= 0);
  const perfect = checked && sel.length === correct.length && correct.every((i) => sel.includes(i));
  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}><b>Which rows survive?</b>{rounds.length > 1 && <span className="pill">Round {k + 1} of {rounds.length}</span>}</div>
      <Sql>{r.sql}</Sql>
      <div className="muted">Tap every row that passes the WHERE, then check.</div>
      <DataTable result={res(r.cols, r.rows)} onRow={checked ? undefined : (i) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))}
        rowClass={(i) => checked ? (correct.includes(i) ? (sel.includes(i) ? "good" : "sel") : sel.includes(i) ? "bad" : undefined) : sel.includes(i) ? "sel" : undefined} />
      {!checked ? <div className="row"><button className="primary" onClick={() => { setChecked(true); const p = sel.length === correct.length && correct.every((i) => sel.includes(i)); if (p) { setScore(score + 1); award(`${id}-r${k}`, 15); } }}>Check</button></div>
        : <>
          <div className={perfect ? "ok" : "err"}><b>{perfect ? "Perfect." : "Not quite."}</b> {r.why}{!perfect && <span> (Green rows survive; pink ones you picked don't; yellow ones you missed.)</span>}</div>
          <div className="row"><button className="primary" onClick={() => { if (rounds.length === 1 && done) done(); else { setK(k + 1); setSel([]); setChecked(false); } }}>{rounds.length === 1 ? "Keep watching ▶" : k === rounds.length - 1 ? "See score" : "Next round →"}</button></div>
        </>}
    </div>
  );
};

// ---------------- labs ----------------
const SELECT_TASKS: Task[] = [
  { id: "sel-1", prompt: <>Show <b>everything</b> in the movies table.</>, answer: 'SELECT * FROM "movies";', hints: ["The star means every column.", 'SELECT * FROM "movies";  (yes, that\'s the whole answer)'] },
  { id: "sel-2", prompt: <>Show only the <b>titles</b>.</>, answer: 'SELECT "title" FROM "movies";', hints: ["Replace the star with the column you want.", 'Column names go in double quotes: "title"'] },
  { id: "sel-3", prompt: <>Show each movie's <b>title and year</b>, in that order.</>, answer: 'SELECT "title", "year" FROM "movies";', hints: ["Separate columns with a comma.", "The order you name them is the order you get them."] },
  { id: "sel-4", prompt: <>Show <b>director first, then title</b>.</>, answer: 'SELECT "director", "title" FROM "movies";', hints: ["Same idea as before, just swap the order."] },
  { id: "sel-5", prompt: <>Show just the <b>first 4 titles</b>.</>, answer: 'SELECT "title" FROM "movies" LIMIT 4;', ordered: true, hints: ["LIMIT goes at the very end.", "LIMIT 4"] },
];
export const SelectLab: React.FC<{ next?: () => void }> = ({ next }) => (
  <Sandbox db="movies" tasks={SELECT_TASKS} start={'SELECT * FROM "movies";'} next={next} nextLabel="On to WHERE"
    intro={<div className="muted" style={{ fontSize: "0.88rem" }}>A real SQLite database runs in this page. Nothing you type can break it: experiment freely.</div>} />
);

const WHERE_TASKS: Task[] = [
  { id: "wh-1", prompt: <>Titles of movies from <b>2016</b>.</>, answer: `SELECT "title" FROM "movies" WHERE "year" = 2016;`, hints: ["WHERE comes after FROM.", "Numbers don't need quotes: WHERE \"year\" = 2016"] },
  { id: "wh-2", prompt: <>Titles of movies directed by <b>Christopher Nolan</b>.</>, answer: `SELECT "title" FROM "movies" WHERE "director" = 'Christopher Nolan';`, hints: ["Text values go in single quotes.", "WHERE \"director\" = 'Christopher Nolan'"] },
  { id: "wh-3", prompt: <>Titles of movies <b>not</b> from the USA.</>, answer: `SELECT "title" FROM "movies" WHERE "country" != 'USA';`, hints: ["!= means not equal (so does <>).", "Or: WHERE NOT \"country\" = 'USA'"] },
  { id: "wh-4", prompt: <>Titles of <b>animated</b> movies from <b>France</b>.</>, answer: `SELECT "title" FROM "movies" WHERE "genre" = 'Animation' AND "country" = 'France';`, hints: ["Both must be true: that's AND."] },
  { id: "wh-5", prompt: <>Titles of movies by <b>Damien Chazelle or Jordan Peele</b>.</>, answer: `SELECT "title" FROM "movies" WHERE "director" = 'Damien Chazelle' OR "director" = 'Jordan Peele';`, hints: ["Either one is enough: that's OR.", "You need the full condition on each side: \"director\" = '…' OR \"director\" = '…'"] },
  { id: "wh-6", prompt: <>Titles of <b>animated</b> movies from <b>Japan or France</b>.</>, answer: `SELECT "title" FROM "movies" WHERE "genre" = 'Animation' AND ("country" = 'Japan' OR "country" = 'France');`, hints: ["AND runs before OR, so you'll need parentheses.", "AND (\"country\" = 'Japan' OR \"country\" = 'France')"] },
];
export const WhereLab: React.FC<{ next?: () => void }> = ({ next }) => {
  const [tab, setTab] = useState<"game" | "write">(() => (isDone("w0p1-surv-r3") ? "write" : "game"));
  return (
    <>
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={tab === "game"} className={tab === "game" ? "on" : ""} onClick={() => setTab("game")}>1 · Which rows survive?</button>
        <button role="tab" aria-selected={tab === "write"} className={tab === "write" ? "on" : ""} onClick={() => setTab("write")}>2 · Write your own</button>
      </div>
      {tab === "game"
        ? <div className="card pink narrow"><Survivors id="w0p1-surv" done={() => setTab("write")} doneLabel="Now write your own →" /></div>
        : <Sandbox db="movies" tasks={WHERE_TASKS} start={'SELECT "title" FROM "movies"\nWHERE '} next={next} nextLabel="Take the mini test" />}
    </>
  );
};

// ---------------- mini test ----------------
export const Quiz: React.FC<{ next?: () => void }> = ({ next }) => {
  const [k, setK] = useState(0);
  const [score, setScore] = useState<Record<number, boolean>>({});
  const right = (i: number) => (first: boolean) => { setScore((s) => ({ ...s, [i]: first })); if (first) award(`quiz-${i}`, 10); };
  const Q = [
    <Choice key={0} q="In a table of movies, one row is…" options={["one movie", "one fact about every movie", "the table's name"]} correct={0} onRight={right(0)}
      why="A row is one thing (one movie). A column is one fact (like year) for every movie." wrongWhy={{ 1: "That's a column." }} />,
    <Choice key={1} q={<>Which part of a query decides <i>how many columns</i> come back?</>} options={["what you list after SELECT", "LIMIT", "WHERE"]} correct={0} onRight={right(1)}
      why="The names after SELECT decide the width. WHERE and LIMIT decide which rows, and how many." />,
    <Choice key={2} q={<>What does <Sql inline>{'SELECT * FROM "movies";'}</Sql> give you?</>} options={["Every column of every row", "Only rows marked with a star", "The first row only"]} correct={0} onRight={right(2)}
      why="* means every column, and with no WHERE or LIMIT you get every row." />,
    <Choice key={3} q="Text values, like a director's name, go in…" options={["single quotes: 'Brad Bird'", "double quotes: \"Brad Bird\"", "no quotes at all"]} correct={0} onRight={right(3)}
      why="Single quotes for values, double quotes for names of tables and columns." wrongWhy={{ 1: "Double quotes are for names, like \"director\". SQLite might let it slide; other databases won't." }} />,
    <Choice key={4} q={<>Spot the bug: <Sql inline>{`SELECT "title" FROM "movies" WHERE "director" = Brad Bird;`}</Sql></>}
      options={["Brad Bird needs single quotes", "WHERE should come before FROM", "There's a missing comma"]} correct={0} onRight={right(4)}
      why="Without quotes, SQL tries to read Brad Bird as names of things, and fails. 'Brad Bird' makes it a value." />,
    <Choice key={5} q={<>Spot the bug: <Sql inline>{`SELECT "title", "year", FROM "movies";`}</Sql></>}
      options={["The comma after \"year\"", "\"year\" needs single quotes", "Nothing, it's fine"]} correct={0} onRight={right(5)}
      why="A comma promises another column. After the last one, leave it out." />,
    <Choice key={6} q={<>With <Sql inline>{`WHERE "genre" = 'Animation' AND "country" = 'Japan' OR "country" = 'France'`}</Sql>, which part runs first?</>}
      options={["The AND part", "The OR part", "Left to right, whatever comes first"]} correct={0} onRight={right(6)}
      why="AND first, like × before +. So any French movie gets in, animated or not. Use parentheses to change that." />,
    <Choice key={7} q={<>Is <Sql inline>.tables</Sql> SQL?</>} options={["No, it's one of SQLite's own dot commands", "Yes, it's part of SQL"]} correct={0} onRight={right(7)}
      why="Dot commands belong to the sqlite3 program. SQL itself has SELECT, FROM, WHERE, LIMIT and friends." />,
  ];
  const answered = (i: number) => i in score;
  const n = Object.keys(score).length, firsts = Object.values(score).filter(Boolean).length;
  const finished = n === Q.length;
  return (
    <div className="stack narrow">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="dots" aria-label="Questions">
          {Q.map((_, i) => <button key={i} className={i === k ? "cur" : answered(i) ? (score[i] ? "first" : "late") : ""} onClick={() => setK(i)} aria-label={`Question ${i + 1}`}>{answered(i) ? (score[i] ? "✓" : "~") : i + 1}</button>)}
        </div>
        <span className="muted">{n}/{Q.length} answered</span>
      </div>
      {k < Q.length && (
        <div className="card" key={k}>
          <div className="muted" style={{ fontSize: "0.875rem", marginBottom: 6 }}>Question {k + 1} of {Q.length}</div>
          {Q[k]}
          {answered(k) && (
            <div className="row" style={{ marginTop: 16, justifyContent: "flex-end" }}>
              {k < Q.length - 1 ? <button className="primary" autoFocus onClick={() => setK(k + 1)}>Next question →</button>
                : <button className="primary" autoFocus onClick={() => setK(Q.length)}>See my score →</button>}
            </div>
          )}
        </div>
      )}
      {k >= Q.length && (
        <div className="card yellow" style={{ textAlign: "center" }}>
          <DeeIcon mood={firsts >= 6 ? "wow" : "happy"} />
          <h2 className="riso">{firsts} / {Q.length} on the first try</h2>
          <p className="muted">{!finished ? "Some questions are still open: click a number above." : firsts === Q.length ? "Flawless." : "The dots marked ~ took a second try: click one to look at it again."}</p>
          {next && <button className="primary big" autoFocus onClick={next}>On to the mission →</button>}
        </div>
      )}
    </div>
  );
};

// ---------------- the mission ----------------
const CAT_TASKS: Task[] = [
  { id: "cat-1", prompt: <>The café wants a list of every cat: <b>all columns</b>.</>, answer: `SELECT * FROM "cats";`, hints: ["This table is called \"cats\"."] },
  { id: "cat-2", prompt: <>For the name tags: each cat's <b>name and breed</b>.</>, answer: `SELECT "name", "breed" FROM "cats";`, hints: ["Two columns, separated by a comma."] },
  { id: "cat-3", prompt: <>For the window display: the <b>first 3 names</b>.</>, answer: `SELECT "name" FROM "cats" LIMIT 3;`, ordered: true, hints: ["LIMIT, at the end."] },
  { id: "cat-4", prompt: <>A visitor loves <b>Siamese</b> cats. Names of all Siamese cats?</>, answer: `SELECT "name" FROM "cats" WHERE "breed" = 'Siamese';`, hints: ["WHERE \"breed\" = '…'", "Spelling and capitals matter inside the quotes: 'Siamese'"] },
  { id: "cat-5", prompt: <>Who's still looking for a home? Names of cats <b>not adopted</b>.</>, answer: `SELECT "name" FROM "cats" WHERE "adopted" = 'no';`, hints: ["Look at the values in the adopted column: they're 'yes' or 'no'."] },
  { id: "cat-6", prompt: <>Names of <b>orange</b> cats that are <b>not adopted</b>.</>, answer: `SELECT "name" FROM "cats" WHERE "color" = 'orange' AND "adopted" = 'no';`, hints: ["Both at once: AND."] },
  { id: "cat-7", prompt: <>Names of <b>Bombay or Persian</b> cats that are <b>not adopted</b>.</>, answer: `SELECT "name" FROM "cats" WHERE ("breed" = 'Bombay' OR "breed" = 'Persian') AND "adopted" = 'no';`, hints: ["Mixing AND and OR? Parentheses.", "(\"breed\" = 'Bombay' OR \"breed\" = 'Persian') AND …"] },
];
export const Mission: React.FC<{ next?: () => void }> = ({ next }) => {
  const [win, setWin] = useState(false);
  return (
    <Sandbox db="cafe" tasks={CAT_TASKS} start={'SELECT * FROM "cats";'} onAllDone={() => { setWin(true); award("w0p1-mission", 50); }} next={next} nextLabel="Finish part 1"
      intro={win
        ? <div className="ok row" style={{ gap: 12 }}><DeeIcon size={48} mood="wow" /><div><b>Mission complete!</b> Every cat accounted for. You can read data with SQL now.</div></div>
        : <div className="row" style={{ gap: 12, alignItems: "flex-start", flexWrap: "nowrap" }}><DeeIcon size={48} /><div style={{ fontSize: "0.92rem" }}><b>The cat café</b> keeps its cats in <code>cafe.db</code>. Answer their questions: nothing new, just this part's ideas on a table you've never seen.</div></div>} />
  );
};
