"use client";

import { useState } from "react";
import { CopyButton, Field, Row, Stack, Stat } from "./ui";

export function TextAnalyzer() {
  const [t, setT] = useState("");
  const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  const sentences = (t.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? []).filter((s) => s.trim()).length;
  const paragraphs = t.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const mins = words / 200;
  return (
    <Stack>
      <Field label="Text"><textarea className="input" rows={8} value={t} onChange={(e) => setT(e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Words" value={String(words)} />
        <Stat label="Characters" value={String(t.length)} />
        <Stat label="Characters (no spaces)" value={String(t.replace(/\s/g, "").length)} />
        <Stat label="Sentences" value={String(sentences)} />
        <Stat label="Paragraphs" value={String(paragraphs)} />
        <Stat label="Reading time" value={words === 0 ? "0 min" : mins < 1 ? "< 1 min" : `${Math.round(mins)} min`} />
      </div>
    </Stack>
  );
}

const words = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9\u00C0-\u024F]+/).filter(Boolean);
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

const CASES: Record<string, (s: string) => string> = {
  UPPERCASE: (s) => s.toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  "Title Case": (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase()),
  "Sentence case": (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase()),
  camelCase: (s) => words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(""),
  PascalCase: (s) => words(s).map(cap).join(""),
  snake_case: (s) => words(s).map((w) => w.toLowerCase()).join("_"),
  "kebab-case": (s) => words(s).map((w) => w.toLowerCase()).join("-"),
};

export function CaseConverter() {
  const [t, setT] = useState("");
  const [out, setOut] = useState("");
  return (
    <Stack>
      <Field label="Text"><textarea className="input" rows={5} value={t} onChange={(e) => setT(e.target.value)} /></Field>
      <div className="flex flex-wrap gap-2">
        {Object.entries(CASES).map(([k, fn]) => (
          <button key={k} className="btn" onClick={() => setOut(fn(t))}>{k}</button>
        ))}
      </div>
      <Field label="Result"><textarea className="input" rows={5} readOnly value={out} /></Field>
      <div><CopyButton text={out} /></div>
    </Stack>
  );
}

function hexToRgb(h: string): [number, number, number] | null {
  let s = h.replace("#", "").trim();
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function ColorConverter() {
  const [hex, setHex] = useState("#2563eb");
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(...rgb) : null;
  const rows = rgb && hsl
    ? [
        ["HEX", `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`],
        ["RGB", `rgb(${rgb.join(", ")})`],
        ["HSL", `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`],
      ]
    : [];
  return (
    <Stack>
      <Row>
        <Field label="Pick a colour"><input type="color" className="h-10 w-24" value={rgb ? `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}` : "#000000"} onChange={(e) => setHex(e.target.value)} /></Field>
        <Field label="HEX value"><input className="input font-mono" value={hex} onChange={(e) => setHex(e.target.value)} /></Field>
      </Row>
      {!rgb && <p className="text-sm text-red-600 dark:text-red-400">Enter a 3 or 6 digit HEX value, like #2563eb.</p>}
      {rows.map(([k, v]) => (
        <div key={k} className="card flex items-center justify-between gap-3 !p-3">
          <div><div className="muted text-xs">{k}</div><div className="font-mono">{v}</div></div>
          <CopyButton text={v} />
        </div>
      ))}
    </Stack>
  );
}
