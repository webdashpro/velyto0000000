"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { CopyButton, ErrorText, Field, Row, Stack, download } from "./ui";

export function QrCodeGenerator() {
  const [kind, setKind] = useState("text");
  const [text, setText] = useState("https://velyto.netlify.app");
  const [ssid, setSsid] = useState("");
  const [pass, setPass] = useState("");
  const [size, setSize] = useState(320);
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");

  const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
  const content =
    kind === "wifi"
      ? `WIFI:T:${pass ? "WPA" : "nopass"};S:${esc(ssid)};P:${esc(pass)};;`
      : kind === "phone"
        ? `tel:${text.replace(/\s+/g, "")}`
        : text;

  useEffect(() => {
    let cancelled = false;
    if (!content.trim() || (kind === "wifi" && !ssid)) {
      setUrl("");
      setErr("");
      return;
    }
    QRCode.toDataURL(content, { width: size, margin: 2, errorCorrectionLevel: ecc })
      .then((d) => {
        if (!cancelled) {
          setUrl(d);
          setErr("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUrl("");
          setErr("This content is too long for a QR code.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [content, size, ecc, kind, ssid]);

  return (
    <Stack>
      <Row>
        <Field label="Type">
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="text">Link or text</option>
            <option value="phone">Phone number</option>
            <option value="wifi">WiFi</option>
          </select>
        </Field>
        <Field label="Error correction">
          <select className="input" value={ecc} onChange={(e) => setEcc(e.target.value as "L" | "M" | "Q" | "H")}>
            <option value="L">Low (7%)</option>
            <option value="M">Medium (15%)</option>
            <option value="Q">Quartile (25%)</option>
            <option value="H">High (30%)</option>
          </select>
        </Field>
      </Row>
      {kind === "wifi" ? (
        <Row>
          <Field label="Network name (SSID)"><input className="input" value={ssid} onChange={(e) => setSsid(e.target.value)} /></Field>
          <Field label="Password (leave empty for open network)"><input className="input" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
        </Row>
      ) : (
        <Field label={kind === "phone" ? "Phone number" : "Content"}>
          <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
      )}
      <Field label={`Size: ${size}px`}><input type="range" min={160} max={800} step={20} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full" /></Field>
      <ErrorText>{err}</ErrorText>
      {url && (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Generated QR code" width={Math.min(size, 320)} height={Math.min(size, 320)} className="rounded border border-slate-200" />
          <div>
            <button className="btn btn-primary" onClick={async () => download(await (await fetch(url)).blob(), "qr-code.png")}>Download PNG</button>
          </div>
        </div>
      )}
    </Stack>
  );
}

const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
};

function randInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

export function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [opts, setOpts] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  function gen() {
    const active = (Object.keys(opts) as (keyof typeof opts)[]).filter((k) => opts[k]);
    if (!active.length) {
      setErr("Select at least one character type.");
      return;
    }
    setErr("");
    const pool = active.map((k) => SETS[k]).join("");
    const chars = active.map((k) => SETS[k][randInt(SETS[k].length)]);
    while (chars.length < len) chars.push(pool[randInt(pool.length)]);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    setPw(chars.slice(0, len).join(""));
  }

  return (
    <Stack>
      <Field label={`Length: ${len}`}><input type="range" min={6} max={64} value={len} onChange={(e) => setLen(+e.target.value)} className="w-full" /></Field>
      <div className="flex flex-wrap gap-4 text-sm">
        {(Object.keys(opts) as (keyof typeof opts)[]).map((k) => (
          <label key={k} className="flex items-center gap-2">
            <input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />
            {k === "lower" ? "a–z" : k === "upper" ? "A–Z" : k === "digits" ? "0–9" : "Symbols"}
          </label>
        ))}
      </div>
      <ErrorText>{err}</ErrorText>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={gen}>Generate</button>
        <CopyButton text={pw} />
      </div>
      {pw && <p className="card break-all font-mono text-lg">{pw}</p>}
    </Stack>
  );
}

export function TextToSpeech() {
  const [text, setText] = useState("Hello, welcome to Velyto.");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  if (!supported) return <p className="text-sm">Your browser does not support speech synthesis.</p>;

  function speak() {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find((x) => x.voiceURI === voice);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    u.rate = rate;
    u.pitch = pitch;
    window.speechSynthesis.speak(u);
  }

  return (
    <Stack>
      <Field label="Text"><textarea className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Row>
        <Field label="Voice">
          <select className="input" value={voice} onChange={(e) => setVoice(e.target.value)}>
            <option value="">Default</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Speed ${rate}×`}><input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full" /></Field>
          <Field label={`Pitch ${pitch}`}><input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={(e) => setPitch(+e.target.value)} className="w-full" /></Field>
        </div>
      </Row>
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={!text.trim()} onClick={speak}>Speak</button>
        <button className="btn" onClick={() => window.speechSynthesis.cancel()}>Stop</button>
      </div>
      {voices.length === 0 && <p className="muted text-xs">No voices listed yet. Some browsers load them after the first click.</p>}
    </Stack>
  );
}

function fmtMs(ms: number) {
  const t = Math.floor(ms / 10);
  const cs = t % 100;
  const s = Math.floor(t / 100) % 60;
  const m = Math.floor(t / 6000);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

export function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const base = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(base.current + (performance.now() - startedAt.current)), 30);
    return () => clearInterval(id);
  }, [running]);

  function start() {
    startedAt.current = performance.now();
    setRunning(true);
  }
  function stop() {
    base.current += performance.now() - startedAt.current;
    setElapsed(base.current);
    setRunning(false);
  }
  function reset() {
    base.current = 0;
    setElapsed(0);
    setLaps([]);
    setRunning(false);
  }

  return (
    <Stack>
      <p className="text-center font-mono text-5xl font-semibold" aria-live="off">{fmtMs(elapsed)}</p>
      <div className="flex justify-center gap-2">
        {running ? <button className="btn btn-primary" onClick={stop}>Stop</button> : <button className="btn btn-primary" onClick={start}>Start</button>}
        <button className="btn" disabled={!running} onClick={() => setLaps([elapsed, ...laps])}>Lap</button>
        <button className="btn" onClick={reset}>Reset</button>
      </div>
      {laps.length > 0 && (
        <ol className="space-y-1 text-sm">
          {laps.map((l, i) => (
            <li key={i} className="flex justify-between border-b border-slate-200 py-1 dark:border-slate-700">
              <span>Lap {laps.length - i}</span>
              <span className="font-mono">{fmtMs(l)}{i < laps.length - 1 ? ` (+${fmtMs(l - laps[i + 1])})` : ""}</span>
            </li>
          ))}
        </ol>
      )}
    </Stack>
  );
}

type Todo = { id: number; text: string; done: boolean };
const KEY = "velyto-todos";

export function TodoList() {
  const [items, setItems] = useState<Todo[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Todo[];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState("");

  function save(next: Todo[]) {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage may be blocked; list still works for this session */
    }
  }

  return (
    <Stack>
      <form className="flex gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        save([...items, { id: Date.now(), text: text.trim(), done: false }]);
        setText("");
      }}>
        <input className="input" placeholder="New task" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary" type="submit">Add</button>
      </form>
      <ul className="space-y-2">
        {items.map((t) => (
          <li key={t.id} className="card flex items-center gap-3 !p-3">
            <input type="checkbox" checked={t.done} onChange={() => save(items.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} aria-label={`Mark "${t.text}" done`} />
            <span className={`flex-1 text-sm ${t.done ? "muted line-through" : ""}`}>{t.text}</span>
            <button className="btn" aria-label="Delete task" onClick={() => save(items.filter((x) => x.id !== t.id))}>✕</button>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="muted text-sm">No tasks yet.</p>}
      {items.some((t) => t.done) && <button className="btn" onClick={() => save(items.filter((t) => !t.done))}>Clear completed</button>}
      <p className="muted text-xs">Saved in this browser only.</p>
    </Stack>
  );
}
