import React, { useEffect, useRef, useState } from "react";
import type { Database } from "sql.js";
import { freshDb, run, type DbName } from "../db";
import { Sql, award, isDone } from "../ui";

type L = { cls: string; text: string };
const FILES: Record<string, DbName> = { "movies.db": "movies", "cafe.db": "cafe" };

/** sqlite3's ".mode table" look. */
function box(columns: string[], rows: (string | number | null)[][]) {
  const cell = (v: unknown) => (v === null ? "" : String(v));
  const w = columns.map((c, i) => Math.max(c.length, ...rows.map((r) => cell(r[i]).length)));
  const line = "+" + w.map((n) => "-".repeat(n + 2)).join("+") + "+";
  const fmt = (r: unknown[]) => "| " + r.map((v, i) => { const s = cell(v); return typeof v === "number" ? s.padStart(w[i]) : s.padEnd(w[i]); }).join(" | ") + " |";
  return [line, fmt(columns), line, ...rows.map(fmt), line].join("\n");
}

const STEPS = [
  { id: "t-open", label: <>Open the database: <Sql inline>sqlite3 movies.db</Sql></> },
  { id: "t-tables", label: <>List its tables: <Sql inline>.tables</Sql></> },
  { id: "t-query", label: <>Ask it anything, for example <Sql inline>{'SELECT * FROM "movies" LIMIT 3;'}</Sql></> },
  { id: "t-quit", label: <>Leave SQLite: <Sql inline>.quit</Sql></> },
];

export const TerminalSim: React.FC<{ next?: () => void }> = ({ next }) => {
  const [lines, setLines] = useState<L[]>([{ cls: "o", text: "Welcome! This is a practice terminal. Type the commands on the right, then press Enter." }]);
  const [mode, setMode] = useState<"shell" | "sqlite">("shell");
  const [db, setDb] = useState<Database | null>(null);
  const [buf, setBuf] = useState("");
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const [, force] = useState(0);
  const inRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [lines]);
  const done = (id: string) => { if (award(id, 10)) force((n) => n + 1); };
  const prompt = mode === "shell" ? "$ " : buf ? "   ...> " : "sqlite> ";

  async function submit(raw: string) {
    const cmd = raw.trim();
    const echo: L = { cls: mode === "shell" ? "p" : "ps", text: prompt + raw };
    const out: L[] = [];
    if (cmd) setHist((h) => [...h, raw]);
    setHi(-1);
    if (mode === "shell") {
      if (!cmd) { /* nothing */ }
      else if (cmd === "clear") { setLines([]); return; }
      else if (cmd === "ls") out.push({ cls: "o", text: "cafe.db  movies.db" });
      else if (/^sqlite3(\s|$)/.test(cmd)) {
        const f = cmd.split(/\s+/)[1];
        if (!f) out.push({ cls: "e", text: "Give sqlite3 a file to open, like: sqlite3 movies.db" });
        else if (!FILES[f]) out.push({ cls: "e", text: `There's no ${f} here (try ls). Real sqlite3 would quietly create an empty new file.` });
        else { setDb(await freshDb(FILES[f])); setMode("sqlite"); out.push({ cls: "o", text: `SQLite version 3 · opened ${f}\nEnter ".help" for usage hints.` }); if (f === "movies.db") done("t-open"); }
      } else if (/^(select|\.tables|\.quit)/i.test(cmd)) out.push({ cls: "e", text: `That's for inside SQLite. Open a database first: sqlite3 movies.db` });
      else out.push({ cls: "e", text: `${cmd.split(" ")[0]}: command not found` });
      setLines((l) => [...l, echo, ...out]); return;
    }
    // inside sqlite3
    if (!buf && cmd.startsWith(".")) {
      const [dot, arg] = cmd.split(/\s+/);
      if (dot === ".quit" || dot === ".exit") { setMode("shell"); setDb(null); done("t-quit"); }
      else if (dot === ".tables") { out.push({ cls: "o", text: db!.exec(`SELECT name FROM sqlite_master WHERE type='table' ORDER BY name`)[0]?.values.map((v) => v[0]).join("  ") ?? "" }); done("t-tables"); }
      else if (dot === ".schema") {
        const r = db!.exec(`SELECT sql FROM sqlite_master WHERE type='table'${arg ? ` AND name='${arg.replace(/'/g, "")}'` : ""}`)[0];
        out.push({ cls: "o", text: r ? r.values.map((v) => v[0] + ";").join("\n") : "" });
      } else if (dot === ".help") out.push({ cls: "o", text: ".tables      list the tables\n.schema      show how the tables are built\n.quit        leave SQLite" });
      else out.push({ cls: "e", text: `Error: unknown command or invalid arguments: "${dot.slice(1)}". Enter ".help" for help` });
      setLines((l) => [...l, echo, ...out]); return;
    }
    const all = (buf ? buf + "\n" : "") + raw;
    if (!all.trim()) { setLines((l) => [...l, echo]); return; }
    if (!all.trim().endsWith(";")) { setBuf(all); setLines((l) => [...l, echo]); return; } // sqlite waits for the semicolon
    setBuf("");
    const r = run(db!, all);
    if (!r.ok) out.push({ cls: "e", text: `Parse error: ${r.error}${r.hint ? `\n→ ${r.hint}` : ""}` });
    else { for (const res of r.results) out.push({ cls: "o", text: box(res.columns, res.rows) }); if (/^\s*select/i.test(all)) done("t-query"); }
    setLines((l) => [...l, echo, ...out]);
  }

  return (
    <div className="ws">
      <section className="panel" aria-label="Steps">
        <div className="panel-head"><span className="label">Your first session</span><span className="pill">{STEPS.filter((s) => isDone(s.id)).length}/{STEPS.length}</span></div>
        <div className="panel-body">
          <div className="prompt">Open the movies database, look around, ask it something, then leave.</div>
          <div>
            {STEPS.map((s, i) => {
              const d = isDone(s.id); const cur = !d && STEPS.slice(0, i).every((p) => isDone(p.id));
              return <div key={s.id} className={`task ${d ? "done" : ""} ${cur ? "cur" : ""}`}><div className="n">{d ? "✓" : i + 1}</div><div>{s.label}</div></div>;
            })}
          </div>
          {STEPS.every((s) => isDone(s.id)) && next && <div className="ok with-action"><b>✓ Session complete.</b><button className="primary" autoFocus onClick={next}>Continue →</button></div>}
          <div className="tip" style={{ fontSize: "0.9rem" }}>Forgot the semicolon? SQLite shows <code>...&gt;</code> and waits: type <code>;</code> and press Enter. <b>↑</b> brings back your last command.</div>
        </div>
      </section>
      <section className="panel blue" aria-label="Terminal">
        <div className="term" onClick={() => inRef.current?.focus()}>
          {lines.map((l, i) => <div key={i} className={`line ${l.cls}`}>{l.text}</div>)}
          <div className="line"><span className={mode === "shell" ? "p" : "ps"}>{prompt}</span>
            <input ref={inRef} value={input} autoFocus aria-label="terminal input" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { const v = input; setInput(""); submit(v); }
                else if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); const k = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1); setHi(k); setInput(hist[k]); }
                else if (e.key === "ArrowDown" && hi >= 0) { e.preventDefault(); const k = hi + 1; if (k >= hist.length) { setHi(-1); setInput(""); } else { setHi(k); setInput(hist[k]); } }
              }} />
          </div>
          <div ref={endRef} />
        </div>
      </section>
    </div>
  );
};
