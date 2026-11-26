"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Field, Row, Stack } from "./tools/ui";

function usePersist<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const set = (next: T) => {
    setV(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* storage blocked: still works for this session */
    }
  };
  return [v, set] as const;
}

type Note = { id: number; title: string; body: string };

function Notes() {
  const [notes, setNotes] = usePersist<Note[]>("velyto-notes", []);
  const [sel, setSel] = useState<number | null>(null);
  const cur = notes.find((n) => n.id === sel);
  const edit = (patch: Partial<Note>) => setNotes(notes.map((n) => (n.id === sel ? { ...n, ...patch } : n)));
  return (
    <div className="grid gap-4 md:grid-cols-[220px_1fr]">
      <div className="space-y-2">
        <button className="btn btn-primary w-full" onClick={() => {
          const n = { id: Date.now(), title: "Untitled note", body: "" };
          setNotes([n, ...notes]);
          setSel(n.id);
        }}>+ New note</button>
        <ul className="space-y-1">
          {notes.map((n) => (
            <li key={n.id}>
              <button className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm ${n.id === sel ? "bg-blue-50 dark:bg-blue-950" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`} onClick={() => setSel(n.id)}>
                {n.title || "Untitled note"}
              </button>
            </li>
          ))}
        </ul>
        {notes.length === 0 && <p className="muted text-sm">No notes yet.</p>}
      </div>
      <div>
        {cur ? (
          <Stack>
            <input className="input font-semibold" value={cur.title} onChange={(e) => edit({ title: e.target.value })} aria-label="Note title" />
            <textarea className="input" rows={14} value={cur.body} onChange={(e) => edit({ body: e.target.value })} aria-label="Note text" />
            <div><button className="btn" onClick={() => { setNotes(notes.filter((n) => n.id !== cur.id)); setSel(null); }}>Delete note</button></div>
          </Stack>
        ) : (
          <p className="muted text-sm">Select or create a note.</p>
        )}
      </div>
    </div>
  );
}

type Card = { id: number; q: string; a: string };

function Flashcards({ cards, setCards }: { cards: Card[]; setCards: (c: Card[]) => void }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const card = cards[Math.min(i, cards.length - 1)];
  return (
    <Stack>
      <form className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim() || !a.trim()) return;
        setCards([...cards, { id: Date.now(), q: q.trim(), a: a.trim() }]);
        setQ("");
        setA("");
      }}>
        <input className="input" placeholder="Question" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Question" />
        <input className="input" placeholder="Answer" value={a} onChange={(e) => setA(e.target.value)} aria-label="Answer" />
        <button className="btn btn-primary" type="submit">Add card</button>
      </form>
      {cards.length === 0 ? <p className="muted text-sm">Add your first card above.</p> : (
        <>
          <button className="card grid min-h-40 w-full place-items-center text-center text-lg" onClick={() => setFlip(!flip)} aria-live="polite">
            <span><span className="muted mb-2 block text-xs">{flip ? "Answer" : "Question"} — click to flip</span>{flip ? card.a : card.q}</span>
          </button>
          <div className="flex items-center justify-between">
            <button className="btn" onClick={() => { setI((Math.min(i, cards.length - 1) - 1 + cards.length) % cards.length); setFlip(false); }}>← Previous</button>
            <span className="muted text-sm">{Math.min(i, cards.length - 1) + 1} / {cards.length}</span>
            <button className="btn" onClick={() => { setI((Math.min(i, cards.length - 1) + 1) % cards.length); setFlip(false); }}>Next →</button>
          </div>
          <ul className="space-y-1 text-sm">
            {cards.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-2 border-b border-slate-200 py-1 dark:border-slate-700">
                <span className="truncate">{c.q} → {c.a}</span>
                <button className="btn" aria-label="Delete card" onClick={() => setCards(cards.filter((x) => x.id !== c.id))}>✕</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Stack>
  );
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

type Q = { q: string; options: string[]; answer: string };

function Quiz({ cards }: { cards: Card[] }) {
  const [qs, setQs] = useState<Q[]>([]);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function start() {
    const list = shuffle(cards).map((c) => {
      const others = shuffle(cards.filter((x) => x.id !== c.id && x.a !== c.a).map((x) => x.a)).slice(0, 3);
      return { q: c.q, answer: c.a, options: shuffle([c.a, ...others]) };
    });
    setQs(list);
    setN(0);
    setScore(0);
    setPicked(null);
    setDone(false);
  }

  if (cards.length < 2) return <p className="muted text-sm">Add at least 2 flashcards to start a quiz. The quiz is built from your flashcards.</p>;
  if (!qs.length) return <button className="btn btn-primary" onClick={start}>Start quiz ({cards.length} questions)</button>;
  if (done) {
    return (
      <Stack>
        <p className="text-2xl font-bold">Score: {score} / {qs.length}</p>
        <button className="btn btn-primary" onClick={start}>Try again</button>
      </Stack>
    );
  }
  const cur = qs[n];
  return (
    <Stack>
      <p className="muted text-sm">Question {n + 1} of {qs.length}</p>
      <p className="text-lg font-semibold">{cur.q}</p>
      <div className="grid gap-2">
        {cur.options.map((o) => {
          const state = picked === null ? "" : o === cur.answer ? "!border-green-600 !bg-green-50 dark:!bg-green-950" : o === picked ? "!border-red-600 !bg-red-50 dark:!bg-red-950" : "";
          return (
            <button key={o} className={`btn !justify-start text-left ${state}`} disabled={picked !== null} onClick={() => {
              setPicked(o);
              if (o === cur.answer) setScore((s) => s + 1);
            }}>{o}</button>
          );
        })}
      </div>
      {picked !== null && (
        <button className="btn btn-primary" onClick={() => {
          if (n + 1 >= qs.length) setDone(true);
          else {
            setN(n + 1);
            setPicked(null);
          }
        }}>{n + 1 >= qs.length ? "See score" : "Next question"}</button>
      )}
    </Stack>
  );
}

function Pomodoro() {
  const [focus, setFocus] = useState(25);
  const [brk, setBrk] = useState(5);
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const endAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(rem);
      if (rem === 0) {
        setRunning(false);
        if (mode === "focus") {
          setSessions((s) => s + 1);
          setMode("break");
          setLeft(brk * 60);
        } else {
          setMode("focus");
          setLeft(focus * 60);
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, mode, brk, focus]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <Stack>
      <Row>
        <Field label="Focus (minutes)"><input type="number" min={1} max={120} className="input" value={focus} disabled={running} onChange={(e) => { const v = Math.max(1, +e.target.value); setFocus(v); if (mode === "focus") setLeft(v * 60); }} /></Field>
        <Field label="Break (minutes)"><input type="number" min={1} max={60} className="input" value={brk} disabled={running} onChange={(e) => { const v = Math.max(1, +e.target.value); setBrk(v); if (mode === "break") setLeft(v * 60); }} /></Field>
      </Row>
      <p className="muted text-center text-sm uppercase tracking-wide">{mode === "focus" ? "Focus time" : "Break time"}</p>
      <p className="text-center font-mono text-6xl font-bold" role="timer">{mm}:{ss}</p>
      <div className="flex justify-center gap-2">
        {running
          ? <button className="btn btn-primary" onClick={() => setRunning(false)}>Pause</button>
          : <button className="btn btn-primary" onClick={() => { endAt.current = Date.now() + left * 1000; setRunning(true); }}>Start</button>}
        <button className="btn" onClick={() => { setRunning(false); setMode("focus"); setLeft(focus * 60); }}>Reset</button>
      </div>
      <p className="muted text-center text-sm">Focus sessions completed in this visit: {sessions}</p>
      <p className="muted text-center text-xs">There is no alarm sound. Keep the tab visible so you notice when time is up.</p>
    </Stack>
  );
}

type Task = { id: number; date: string; text: string; done: boolean };

function Planner() {
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const [tasks, setTasks] = usePersist<Task[]>("velyto-planner", []);
  const [date, setDate] = useState(iso);
  const [text, setText] = useState("");
  const dates = Array.from(new Set(tasks.map((t) => t.date))).sort();
  return (
    <Stack>
      <form className="grid gap-2 sm:grid-cols-[160px_1fr_auto]" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim() || !date) return;
        setTasks([...tasks, { id: Date.now(), date, text: text.trim(), done: false }]);
        setText("");
      }}>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
        <input className="input" placeholder="What to study or finish" value={text} onChange={(e) => setText(e.target.value)} aria-label="Task" />
        <button className="btn btn-primary" type="submit">Add</button>
      </form>
      {dates.length === 0 && <p className="muted text-sm">No planned tasks yet.</p>}
      {dates.map((d) => (
        <div key={d}>
          <h3 className="mb-1 text-sm font-semibold">{new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}{d === iso ? " (today)" : ""}</h3>
          <ul className="space-y-1">
            {tasks.filter((t) => t.date === d).map((t) => (
              <li key={t.id} className="card flex items-center gap-3 !p-2 text-sm">
                <input type="checkbox" checked={t.done} onChange={() => setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} aria-label={`Done: ${t.text}`} />
                <span className={`flex-1 ${t.done ? "muted line-through" : ""}`}>{t.text}</span>
                <button className="btn" aria-label="Delete task" onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}>✕</button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Stack>
  );
}

type Resume = { name: string; title: string; email: string; phone: string; place: string; summary: string; skills: string; experience: string; education: string };
const EMPTY: Resume = { name: "", title: "", email: "", phone: "", place: "", summary: "", skills: "", experience: "", education: "" };

function ResumeBuilder() {
  const [r, setR] = usePersist<Resume>("velyto-resume", EMPTY);
  const f = (k: keyof Resume, label: string, area = false) => (
    <Field label={label}>
      {area
        ? <textarea className="input !font-sans" rows={4} value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} />
        : <input className="input" value={r[k]} onChange={(e) => setR({ ...r, [k]: e.target.value })} />}
    </Field>
  );
  const lines = (s: string) => s.split("\n").filter((l) => l.trim());
  const contact = [r.email, r.phone, r.place].filter(Boolean).join(" · ");
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 print:hidden">
        <Row>{f("name", "Full name")}{f("title", "Job title or goal")}</Row>
        <Row>{f("email", "Email")}{f("phone", "Phone")}</Row>
        {f("place", "City / state")}
        {f("summary", "Summary (2–3 lines)", true)}
        {f("skills", "Skills (separate with commas)")}
        {f("experience", "Experience / projects (one item per line)", true)}
        {f("education", "Education (one item per line)", true)}
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => window.print()}>Print / Save as PDF</button>
          <button className="btn" onClick={() => setR(EMPTY)}>Clear</button>
        </div>
        <p className="muted text-xs">In the print window choose &quot;Save as PDF&quot; as the destination. Your details are saved in this browser only.</p>
      </div>
      <div className="resume-print rounded-lg border border-slate-300 bg-white p-8 text-slate-900">
        <h2 className="text-2xl font-bold text-blue-700">{r.name || "Your Name"}</h2>
        {r.title && <p className="text-sm font-medium">{r.title}</p>}
        {contact && <p className="text-xs text-slate-600">{contact}</p>}
        {r.summary && <Block title="Summary"><p className="text-sm">{r.summary}</p></Block>}
        {r.skills && <Block title="Skills"><p className="text-sm">{r.skills.split(",").map((s) => s.trim()).filter(Boolean).join(" · ")}</p></Block>}
        {lines(r.experience).length > 0 && <Block title="Experience / Projects"><ul className="list-disc pl-5 text-sm">{lines(r.experience).map((l, i) => <li key={i}>{l}</li>)}</ul></Block>}
        {lines(r.education).length > 0 && <Block title="Education"><ul className="list-disc pl-5 text-sm">{lines(r.education).map((l, i) => <li key={i}>{l}</li>)}</ul></Block>}
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-4">
      <h3 className="mb-1 border-b border-slate-300 text-xs font-bold uppercase tracking-wide text-slate-600">{title}</h3>
      {children}
    </section>
  );
}

const TABS = ["Notes", "Flashcards", "Quiz", "Pomodoro", "Planner", "Resume"] as const;

export default function StudyApp() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Notes");
  const [cards, setCards] = usePersist<Card[]>("velyto-cards", []);
  return (
    <div>
      <div role="tablist" aria-label="Study tools" className="mb-5 flex flex-wrap gap-2 print:hidden">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`btn ${tab === t ? "btn-primary" : ""}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      <div role="tabpanel">
        {tab === "Notes" && <Notes />}
        {tab === "Flashcards" && <Flashcards cards={cards} setCards={setCards} />}
        {tab === "Quiz" && <Quiz cards={cards} />}
        {tab === "Pomodoro" && <Pomodoro />}
        {tab === "Planner" && <Planner />}
        {tab === "Resume" && <ResumeBuilder />}
      </div>
    </div>
  );
}
