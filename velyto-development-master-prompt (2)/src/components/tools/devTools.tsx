"use client";

import { useMemo, useState } from "react";
import { CopyButton, ErrorText, Field, Row, Stack } from "./ui";

export function JsonFormatter() {
  const [input, setInput] = useState('{"name":"Velyto","tools":34}');
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");
  const [indent, setIndent] = useState(2);

  function run(minify: boolean) {
    try {
      const v = JSON.parse(input);
      setOut(minify ? JSON.stringify(v) : JSON.stringify(v, null, indent));
      setErr("");
    } catch (e) {
      setOut("");
      setErr(e instanceof Error ? e.message : "Invalid JSON");
    }
  }

  return (
    <Stack>
      <Field label="JSON"><textarea className="input" rows={8} value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn btn-primary" onClick={() => run(false)}>Format</button>
        <button className="btn" onClick={() => run(true)}>Minify</button>
        <select className="input !w-auto" value={indent} onChange={(e) => setIndent(+e.target.value)} aria-label="Indent">
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
        </select>
        <CopyButton text={out} />
      </div>
      <ErrorText>{err}</ErrorText>
      {out && <pre className="card overflow-x-auto text-sm">{out}</pre>}
    </Stack>
  );
}

function utf8ToB64(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
function b64ToUtf8(s: string) {
  const bin = atob(s.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function Base64Tool() {
  const [input, setInput] = useState("");
  const [out, setOut] = useState("");
  const [err, setErr] = useState("");
  function go(enc: boolean) {
    try {
      setOut(enc ? utf8ToB64(input) : b64ToUtf8(input));
      setErr("");
    } catch {
      setOut("");
      setErr(enc ? "Could not encode this text." : "This is not valid Base64 text.");
    }
  }
  return (
    <Stack>
      <Field label="Input"><textarea className="input" rows={6} value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={() => go(true)}>Encode</button>
        <button className="btn" onClick={() => go(false)}>Decode</button>
        <CopyButton text={out} />
      </div>
      <ErrorText>{err}</ErrorText>
      {out && <pre className="card whitespace-pre-wrap break-all text-sm">{out}</pre>}
    </Stack>
  );
}

export function JwtDecoder() {
  const [token, setToken] = useState("");
  type JwtResult =
    | { error: string }
    | { header: unknown; payload: unknown; extra: string[] }
    | null;
  const result = useMemo((): JwtResult => {
    const t = token.trim();
    if (!t) return null;
    const parts = t.split(".");
    if (parts.length !== 3) return { error: "A JWT has three parts separated by dots." };
    try {
      const header = JSON.parse(b64ToUtf8(parts[0]));
      const payload = JSON.parse(b64ToUtf8(parts[1]));
      const extra: string[] = [];
      for (const k of ["iat", "nbf", "exp"] as const) {
        if (typeof payload[k] === "number") extra.push(`${k}: ${new Date(payload[k] * 1000).toLocaleString()}`);
      }
      if (typeof payload.exp === "number") extra.push(payload.exp * 1000 < Date.now() ? "Token has expired." : "Token has not expired yet.");
      return { header, payload, extra };
    } catch {
      return { error: "Could not decode this token. Check that it was copied fully." };
    }
  }, [token]);

  return (
    <Stack>
      <Field label="JWT"><textarea className="input" rows={5} value={token} onChange={(e) => setToken(e.target.value)} /></Field>
      {result && "error" in result && <ErrorText>{result.error}</ErrorText>}
      {result && "header" in result && (
        <>
          <div><h3 className="mb-1 font-semibold">Header</h3><pre className="card overflow-x-auto text-sm">{JSON.stringify(result.header, null, 2)}</pre></div>
          <div><h3 className="mb-1 font-semibold">Payload</h3><pre className="card overflow-x-auto text-sm">{JSON.stringify(result.payload, null, 2)}</pre></div>
          {result.extra.length > 0 && <ul className="text-sm">{result.extra.map((x) => <li key={x}>{x}</li>)}</ul>}
          <p className="muted text-xs">Signature is not verified.</p>
        </>
      )}
    </Stack>
  );
}

export function RegexTester() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+\\.com)");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("hello@example.com, test@velyto.com");
  const res = useMemo(() => {
    if (!pattern) return { matches: [] as RegExpMatchArray[] };
    try {
      const f = flags.includes("g") ? flags : flags + "g";
      const re = new RegExp(pattern, f);
      return { matches: Array.from(text.matchAll(re)).slice(0, 200) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Invalid pattern", matches: [] as RegExpMatchArray[] };
    }
  }, [pattern, flags, text]);

  return (
    <Stack>
      <Row>
        <Field label="Pattern"><input className="input font-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} /></Field>
        <Field label="Flags (g is always on)"><input className="input font-mono" value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^dgimsuvy]/g, ""))} /></Field>
      </Row>
      <Field label="Test text"><textarea className="input" rows={6} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <ErrorText>{"error" in res ? res.error : ""}</ErrorText>
      <p className="text-sm font-medium">{res.matches.length} match{res.matches.length === 1 ? "" : "es"}{res.matches.length === 200 ? " (showing first 200)" : ""}</p>
      <ul className="space-y-2">
        {res.matches.map((m, i) => (
          <li key={i} className="card !p-3 text-sm">
            <div><span className="muted">#{i + 1} at {m.index}:</span> <code className="font-mono">{m[0]}</code></div>
            {m.length > 1 && <div className="muted mt-1">Groups: {Array.from(m).slice(1).map((g, k) => <code key={k} className="mr-2 font-mono">{k + 1}={String(g)}</code>)}</div>}
          </li>
        ))}
      </ul>
    </Stack>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inline(s: string): string {
  return s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, '<a href="$2" rel="noopener noreferrer" target="_blank">$1</a>');
}

export function renderMarkdown(src: string): string {
  const lines = escapeHtml(src).split("\n");
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  let code = false;
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };
  const closeList = () => {
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flush();
      closeList();
      out.push(code ? "</pre>" : "<pre>");
      code = !code;
      continue;
    }
    if (code) {
      out.push(line + "\n");
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    const ul = line.match(/^\s*[-*]\s+(.*)$/);
    const ol = line.match(/^\s*\d+\.\s+(.*)$/);
    const bq = line.match(/^&gt;\s?(.*)$/);
    if (h) {
      flush();
      closeList();
      out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
    } else if (ul || ol) {
      flush();
      const kind = ul ? "ul" : "ol";
      if (list !== kind) {
        closeList();
        out.push(`<${kind}>`);
        list = kind;
      }
      out.push(`<li>${inline((ul ?? ol)![1])}</li>`);
    } else if (bq) {
      flush();
      closeList();
      out.push(`<blockquote>${inline(bq[1])}</blockquote>`);
    } else if (!line.trim()) {
      flush();
      closeList();
    } else {
      closeList();
      para.push(line.trim());
    }
  }
  flush();
  closeList();
  if (code) out.push("</pre>");
  return out.join("\n");
}

export function MarkdownPreview() {
  const [md, setMd] = useState("# Hello\n\nWrite **Markdown** here.\n\n- Item one\n- Item two\n\n> A quote with `code`.");
  const html = useMemo(() => renderMarkdown(md), [md]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Markdown"><textarea className="input" rows={14} value={md} onChange={(e) => setMd(e.target.value)} /></Field>
      <div>
        <span className="label">Preview</span>
        <div className="md-preview card min-h-[12rem]" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

type DiffLine = { t: "same" | "add" | "del"; s: string };

function diffLines(a: string[], b: string[]): DiffLine[] {
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ t: "same", s: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ t: "del", s: a[i++] });
    else out.push({ t: "add", s: b[j++] });
  }
  while (i < n) out.push({ t: "del", s: a[i++] });
  while (j < m) out.push({ t: "add", s: b[j++] });
  return out;
}

export function DiffChecker() {
  const [a, setA] = useState("one\ntwo\nthree");
  const [b, setB] = useState("one\n2\nthree\nfour");
  const [res, setRes] = useState<DiffLine[] | null>(null);
  const [err, setErr] = useState("");
  function compare() {
    const la = a.split("\n");
    const lb = b.split("\n");
    if (la.length > 3000 || lb.length > 3000) {
      setErr("Each text can have at most 3000 lines.");
      setRes(null);
      return;
    }
    setErr("");
    setRes(diffLines(la, lb));
  }
  return (
    <Stack>
      <Row>
        <Field label="Original"><textarea className="input" rows={8} value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="Changed"><textarea className="input" rows={8} value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </Row>
      <button className="btn btn-primary" onClick={compare}>Compare</button>
      <ErrorText>{err}</ErrorText>
      {res && (
        <>
          <p className="text-sm">{res.filter((l) => l.t === "add").length} added, {res.filter((l) => l.t === "del").length} removed.</p>
          <pre className="card overflow-x-auto text-sm">
            {res.map((l, i) => (
              <div key={i} className={l.t === "add" ? "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200" : l.t === "del" ? "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200" : ""}>
                {l.t === "add" ? "+ " : l.t === "del" ? "- " : "  "}{l.s}
              </div>
            ))}
          </pre>
        </>
      )}
    </Stack>
  );
}

function minifyCss(s: string) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}
function minifyHtml(s: string) {
  return s
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function Minifier() {
  const [kind, setKind] = useState("css");
  const [src, setSrc] = useState("body {\n  margin: 0;  /* reset */\n  color: #333;\n}\n");
  const out = kind === "css" ? minifyCss(src) : minifyHtml(src);
  const saved = src.length ? Math.round((1 - out.length / src.length) * 100) : 0;
  return (
    <Stack>
      <Field label="Language">
        <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="css">CSS</option>
          <option value="html">HTML</option>
        </select>
      </Field>
      <Field label="Input"><textarea className="input" rows={8} value={src} onChange={(e) => setSrc(e.target.value)} /></Field>
      <div className="flex items-center gap-3">
        <CopyButton text={out} />
        <span className="muted text-sm">{src.length} → {out.length} characters ({saved}% smaller)</span>
      </div>
      <pre className="card whitespace-pre-wrap break-all text-sm">{out}</pre>
    </Stack>
  );
}

function parseCsv(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export function CsvViewer() {
  const [text, setText] = useState("name,city\nAsha,Delhi\nRavi,\"Pune, MH\"");
  const [sep, setSep] = useState(",");
  const rows = useMemo(() => parseCsv(text, sep), [text, sep]);
  const shown = rows.slice(0, 501);
  return (
    <Stack>
      <Row>
        <Field label="Open a file">
          <input type="file" accept=".csv,.tsv,.txt,text/csv" className="input" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setText(await f.text());
          }} />
        </Field>
        <Field label="Separator">
          <select className="input" value={sep} onChange={(e) => setSep(e.target.value)}>
            <option value=",">Comma</option>
            <option value=";">Semicolon</option>
            <option value={"\t"}>Tab</option>
            <option value="|">Pipe</option>
          </select>
        </Field>
      </Row>
      <Field label="Or paste CSV"><textarea className="input" rows={5} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <p className="muted text-sm">{rows.length} rows{rows.length > 501 ? " (first 500 data rows shown)" : ""}. The first row is shown as the header.</p>
      <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
            <tr>{(shown[0] ?? []).map((h, i) => <th key={i} className="p-2 text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {shown.slice(1).map((r, i) => (
              <tr key={i} className="border-t border-slate-200 dark:border-slate-700">{r.map((c, k) => <td key={k} className="p-2">{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </Stack>
  );
}
