// A real SQLite database running in the browser (sql.js = SQLite compiled to WebAssembly).
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { CATS_SQL, MOVIES_SQL } from "./data/datasets";

let SQL: SqlJsStatic | null = null;
let loading: Promise<SqlJsStatic> | null = null;

export async function sqlite(): Promise<SqlJsStatic> {
  if (SQL) return SQL;
  loading ??= initSqlJs({ locateFile: () => wasmUrl });
  SQL = await loading;
  return SQL;
}

/** A fresh database with the course's tables (each sandbox gets its own, so nothing leaks between exercises). */
export type DbName = "movies" | "cafe";
export async function freshDb(name: DbName): Promise<Database> {
  const S = await sqlite();
  const db = new S.Database();
  db.run(name === "movies" ? MOVIES_SQL : CATS_SQL);
  return db;
}

export type Result = { columns: string[]; rows: (string | number | null)[][] };
export type RunOutcome = { ok: true; results: Result[] } | { ok: false; error: string; hint?: string };

/** Phones type “smart” quotes; SQL needs straight ones. */
export const straighten = (sql: string) => sql.replace(/[\u201C\u201D\u201E]/g, '"').replace(/[\u2018\u2019\u201A]/g, "'");

export function run(db: Database, sql: string): RunOutcome {
  sql = straighten(sql);
  try {
    const res = db.exec(sql);
    return { ok: true, results: res.map((r) => ({ columns: r.columns, rows: r.values as Result["rows"] })) };
  } catch (e: any) {
    const error = String(e?.message ?? e);
    return { ok: false, error, hint: explain(error, sql, db) };
  }
}

/** Plain-English help for the errors beginners actually hit. */
export function explain(error: string, sql: string, db: Database): string | undefined {
  const tables = (() => { try { return db.exec(`SELECT name FROM sqlite_master WHERE type='table'`)[0]?.values.map((v) => String(v[0])) ?? []; } catch { return []; } })();
  let m = error.match(/no such column: (.+)$/);
  if (m) {
    const name = m[1].trim();
    if (/^[A-Z]/.test(name) || /\s/.test(name))
      return `SQL read ${name} as the name of a column. If you meant a piece of text, put it in single quotes: '${name}'.`;
    return `There's no column called ${name}. Check the spelling (column names are listed above the editor).`;
  }
  m = error.match(/no such table: (.+)$/);
  if (m) return `There's no table called ${m[1]}. Tables in this database: ${tables.join(", ")}.`;
  if (/incomplete input/.test(error)) return `SQL got to the end before your question was finished. Is a quote or a bracket left open?`;
  if (/unrecognized token: "'/.test(error) || /unrecognized token/.test(error)) return `A quote was opened but never closed.`;
  m = error.match(/near "(.+?)": syntax error/);
  if (m) {
    const w = m[1];
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const bare = sql.match(new RegExp(`(?:=|!=|<>)\\s*([A-Za-z][^'"=;]*?\\b${esc})\\b`));
    if (bare) return `It looks like text without quotes. Put the value in single quotes: '${bare[1].trim()}'.`;
    if (/^from$/i.test(w)) return `Something is off just before FROM. A stray comma after the last column, maybe?`;
    if (/^where$/i.test(w)) return `Something is off just before WHERE. Did you name the table after FROM?`;
    return `SQL got confused near "${w}". Check the order: SELECT … FROM … WHERE … LIMIT …`;
  }
  if (/You can only execute one statement/.test(error)) return `Run one query at a time.`;
  return undefined;
}

/** Gentle notes on queries that run but teach a bad habit. */
export function lint(sql: string, db: Database): string | undefined {
  const cols = new Set<string>();
  const tables = (db.exec(`SELECT name FROM sqlite_master WHERE type='table'`)[0]?.values ?? []).map((v) => String(v[0]));
  for (const t of tables) for (const r of db.exec(`PRAGMA table_info("${t}")`)[0]?.values ?? []) cols.add(String(r[1]).toLowerCase());
  // a double-quoted name that isn't a column or a table: SQLite silently turns it into text
  const ghost = [...sql.matchAll(/(?<![=<>!]\s*)"([^"]+)"/g)].map((m) => m[1]).find((v) => !cols.has(v.toLowerCase()) && !tables.some((t) => t.toLowerCase() === v.toLowerCase()));
  if (ghost) return `Careful: there's no column called "${ghost}", so SQLite quietly treated it as the text '${ghost}'. Check the spelling. Columns here: ${[...cols].join(", ")}.`;
  const dq = [...sql.matchAll(/=\s*"([^"]+)"/g)].map((m) => m[1]).filter((v) => !cols.has(v.toLowerCase()));
  if (dq.length) return `This ran because SQLite is forgiving, but "${dq[0]}" is a value, so it belongs in single quotes: '${dq[0]}'. Other databases would refuse it.`;
  return undefined;
}

/** Compare a learner's result with the expected one: same columns (by count and order), same rows. */
export function sameResult(got: Result | undefined, want: Result | undefined, ordered: boolean): { ok: boolean; why?: string } {
  if (!want) return { ok: !got };
  if (!got) return { ok: false, why: "Your query didn't return any rows." };
  if (got.columns.length !== want.columns.length)
    return { ok: false, why: `You got ${got.columns.length} column${got.columns.length === 1 ? "" : "s"}; the task needs ${want.columns.length}.` };
  const key = (r: Result["rows"][number]) => JSON.stringify(r);
  const g = got.rows.map(key), w = want.rows.map(key);
  if (g.length !== w.length) return { ok: false, why: `You got ${g.length} row${g.length === 1 ? "" : "s"}; the task needs ${w.length}.` };
  if (ordered ? g.join() !== w.join() : [...g].sort().join() !== [...w].sort().join())
    return { ok: false, why: "Right shape, but different rows or columns. Check which columns you picked and in what order." };
  return { ok: true };
}
