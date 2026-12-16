import React, { useEffect, useRef, useState } from "react";
import type { Database } from "sql.js";
import { freshDb, lint, run, sameResult, straighten, type DbName, type Result } from "../db";
import { DataTable, DeeIcon, Sql, award, isDone } from "../ui";

export type Task = { id: string; prompt: React.ReactNode; answer: string; ordered?: boolean; hints: string[]; xp?: number };
type Out = { result?: Result; error?: string; hint?: string; note?: string; verdict?: { ok: boolean; why?: string } };

/** A practice workspace: everything about the task on the left; the editor, Run, the verdict and the result stacked on the right. */
export const Sandbox: React.FC<{ db: DbName; tasks: Task[]; start?: string; onAllDone?: () => void; next?: () => void; nextLabel?: string; intro?: React.ReactNode }> = ({ db: dbName, tasks, start = "", onAllDone, next, nextLabel = "Continue", intro }) => {
  const [db, setDb] = useState<Database | null>(null);
  const [cur, setCur] = useState(() => Math.max(0, tasks.findIndex((t) => !isDone(t.id))));
  const [sql, setSql] = useState(start);
  const [out, setOut] = useState<Out | null>(null);
  const [hintN, setHintN] = useState(0);
  const [peek, setPeek] = useState(false);
  const [, force] = useState(0);
  const ta = useRef<HTMLTextAreaElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => { let live = true; freshDb(dbName).then((d) => live && setDb(d)); return () => { live = false; }; }, [dbName]);
  useEffect(() => { setHintN(0); setPeek(false); setOut(null); ta.current?.focus({ preventScroll: true }); }, [cur]);
  useEffect(() => { if (out?.verdict?.ok) nextBtn.current?.focus({ preventScroll: true }); }, [out]);

  const task = tasks[cur];
  const doneN = tasks.filter((t) => isDone(t.id)).length;
  const allDone = doneN === tasks.length;
  const schema = db ? db.exec(`SELECT name FROM sqlite_master WHERE type='table'`)[0]?.values.map((v) => {
    const t = String(v[0]);
    return { t, cols: db.exec(`PRAGMA table_info("${t}")`)[0].values.map((c) => String(c[1])) };
  }) ?? [] : [];

  /** Click a column or table name to type it into the editor at the cursor. */
  function insert(text: string) {
    const el = ta.current; if (!el) return;
    const a = el.selectionStart ?? sql.length, b = el.selectionEnd ?? a;
    const before = sql.slice(0, a), pad = before && !/[\s(,]$/.test(before) ? " " : "";
    setSql(before + pad + text + sql.slice(b));
    requestAnimationFrame(() => { el.focus(); const pos = a + pad.length + text.length; el.setSelectionRange(pos, pos); });
  }

  function go() {
    if (!db || !sql.trim()) return;
    const r = run(db, sql);
    if (!r.ok) { setOut({ error: r.error, hint: r.hint }); return; }
    const result = r.results[r.results.length - 1];
    let verdict;
    if (task) {
      const want = run(db, task.answer);
      verdict = want.ok ? sameResult(result, want.results[0], !!task.ordered) : { ok: false };
      if (verdict.ok) { award(task.id, task.xp ?? 15); force((n) => n + 1); if (tasks.every((t) => isDone(t.id))) onAllDone?.(); }
    }
    setOut({ result, note: lint(sql, db), verdict });
  }
  const goNextTask = () => { const k = tasks.findIndex((t, i) => i > cur && !isDone(t.id)); setCur(k >= 0 ? k : Math.min(cur + 1, tasks.length - 1)); };

  return (
    <div className="ws">
      {/* LEFT: the task and everything you need for it */}
      <section className="panel" aria-label="Task">
        <div className="panel-head">
          <span className="label">Task {cur + 1} of {tasks.length}</span>
          <div className="tdots" aria-label="Tasks">
            {tasks.map((t, i) => (
              <button key={t.id} className={`${isDone(t.id) ? "done" : ""} ${i === cur ? "cur" : ""}`} onClick={() => setCur(i)}
                title={typeof t.prompt === "string" ? t.prompt : `Task ${i + 1}`} aria-label={`Task ${i + 1}${isDone(t.id) ? ", done" : ""}`}>{isDone(t.id) ? "✓" : i + 1}</button>
            ))}
          </div>
        </div>
        <div className="panel-body">
          {intro}
          {task && <div className="prompt">{task.prompt}</div>}
          {task && (
            <div className="row">
              {hintN < task.hints.length && <button className="small" onClick={() => setHintN(hintN + 1)}>💡 Hint {hintN + 1}/{task.hints.length}</button>}
              {!peek && <button className="ghost small" onClick={() => setPeek(true)}>Show an answer</button>}
              <span style={{ marginLeft: "auto" }} className="row">
                <button className="small" disabled={cur === 0} onClick={() => setCur(cur - 1)} aria-label="Previous task">←</button>
                <button className="small" disabled={cur === tasks.length - 1} onClick={() => setCur(cur + 1)}>{task && isDone(task.id) ? "Next →" : "Skip →"}</button>
              </span>
            </div>
          )}
          {task?.hints.slice(0, hintN).map((h, i) => <div key={i} className="tip">💡 {h}</div>)}
          {peek && task && <div><div className="label" style={{ marginBottom: 4 }}>One answer</div><Sql>{task.answer}</Sql></div>}
          <div>
            <div className="label">Tables & columns <span style={{ textTransform: "none", fontWeight: 500 }}>· click to type</span></div>
            {schema.map((s) => (
              <div key={s.t} className="cols">
                <button className="chip tbl" onClick={() => insert(`"${s.t}"`)}>"{s.t}"</button>
                {s.cols.map((c) => <button key={c} className="chip" onClick={() => insert(`"${c}"`)}>{c}</button>)}
              </div>
            ))}
          </div>
          <div className="alltasks">
            <div className="label" style={{ marginBottom: "0.3rem" }}>All tasks · {doneN}/{tasks.length}</div>
            <div className="tasklist">
              {tasks.map((tk, i) => (
                <button key={tk.id} className={`${isDone(tk.id) ? "done" : ""} ${i === cur ? "cur" : ""}`} onClick={() => setCur(i)}>
                  <span className="n">{isDone(tk.id) ? "✓" : i + 1}</span><span>{tk.prompt}</span>
                </button>
              ))}
            </div>
          </div>
          <details className="syntax" open>
            <summary>Syntax reminder</summary>
            <div style={{ marginTop: 10 }}><Sql>{`SELECT "col1", "col2" FROM "table"\nWHERE "col" = 'text' AND "num" != 3\nLIMIT 5;`}</Sql></div>
            <div className="muted" style={{ marginTop: 6, fontSize: "0.85rem" }}><span className="nm">"double"</span> for names · <span className="vl">'single'</span> for text values</div>
          </details>
        </div>
      </section>

      {/* RIGHT: write, run, see */}
      <section className="panel blue" aria-label="Editor and result">
        <div className="editor-box">
          <textarea ref={ta} value={sql} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" aria-label="SQL editor" placeholder='SELECT * FROM "movies";'
            onChange={(e) => setSql(straighten(e.target.value))} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } }} />
        </div>
        <div className="toolbar">
          <button className="primary" onClick={go} disabled={!db}>▶ Run <kbd>Ctrl ↵</kbd></button>
          {out?.verdict?.ok && <span className="verdict ok">✓ Correct!
            {allDone ? (next && <button ref={nextBtn} className="primary small" onClick={next}>{nextLabel} →</button>)
              : <button ref={nextBtn} className="primary small" onClick={goNextTask}>Next task →</button>}</span>}
          {out?.verdict && !out.verdict.ok && <span className="verdict no">✗ Not yet: {out.verdict.why}</span>}
          {out?.error && <span className="verdict no">✗ That didn't run</span>}
          <span className="muted" style={{ marginLeft: "auto", fontSize: "0.85rem" }}>{doneN}/{tasks.length} done</span>
        </div>
        <div className="results-area">
          {out?.error && <div className="err"><b>{out.hint ?? "Check the spelling and the quotes."}</b><div><code>SQLite said: {out.error}</code></div></div>}
          {out?.note && <div className="tip">{out.note}</div>}
          {out?.result && <DataTable result={out.result} max={80} />}
          {out && !out.error && !out.result && <div className="muted">The query ran, and returned no rows.</div>}
          {!out && (
            <div className="empty"><div><DeeIcon size={64} mood="think" /><div style={{ marginTop: 8 }}>Your result appears here.</div>
              <div style={{ fontSize: "0.85rem" }}>Write a query above, then press <b>Run</b> or <kbd>Ctrl ↵</kbd>.</div></div></div>
          )}
        </div>
      </section>
    </div>
  );
};
