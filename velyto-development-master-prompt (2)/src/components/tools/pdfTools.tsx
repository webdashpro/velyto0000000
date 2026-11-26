"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { baseName, canvasToBlob, download, ErrorText, Field, fmtBytes, loadImage, Row, Stack } from "./ui";

function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

const PAGES: Record<string, [number, number] | null> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  fit: null,
};

export function ImageToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [size, setSize] = useState("a4");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= files.length) return;
    const next = [...files];
    [next[i], next[j]] = [next[j], next[i]];
    setFiles(next);
  }

  async function make() {
    setErr("");
    setBusy(true);
    try {
      const pdf = await PDFDocument.create();
      for (const f of files) {
        let img;
        if (f.type === "image/jpeg") img = await pdf.embedJpg(await f.arrayBuffer());
        else if (f.type === "image/png") img = await pdf.embedPng(await f.arrayBuffer());
        else {
          // other formats the browser can open (e.g. WebP) are re-drawn as PNG
          const el = await loadImage(f);
          const c = document.createElement("canvas");
          c.width = el.width;
          c.height = el.height;
          c.getContext("2d")!.drawImage(el, 0, 0);
          img = await pdf.embedPng(await (await canvasToBlob(c, "image/png")).arrayBuffer());
        }
        const dims = PAGES[size];
        if (!dims) {
          const page = pdf.addPage([img.width, img.height]);
          page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
        } else {
          const [pw, ph] = dims;
          const page = pdf.addPage([pw, ph]);
          const margin = 24;
          const s = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height, 1 * Math.max(pw, ph));
          const w = img.width * s;
          const h = img.height * s;
          page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
      }
      download(pdfBlob(await pdf.save()), "images.pdf");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not create the PDF.");
    }
    setBusy(false);
  }

  return (
    <Stack>
      <Row>
        <Field label="Add images">
          <input type="file" accept="image/*" multiple className="input" onChange={(e) => {
            setFiles((p) => [...p, ...Array.from(e.target.files ?? [])]);
            e.target.value = "";
          }} />
        </Field>
        <Field label="Page size">
          <select className="input" value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="a4">A4</option>
            <option value="letter">Letter</option>
            <option value="fit">Same size as each image</option>
          </select>
        </Field>
      </Row>
      <FileList files={files} setFiles={setFiles} move={move} />
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-primary" disabled={!files.length || busy} onClick={make}>
        {busy ? "Creating…" : `Create PDF (${files.length} page${files.length === 1 ? "" : "s"})`}
      </button>
    </Stack>
  );
}

function FileList({ files, setFiles, move }: { files: File[]; setFiles: (f: File[]) => void; move: (i: number, d: number) => void }) {
  if (!files.length) return null;
  return (
    <ol className="space-y-2">
      {files.map((f, i) => (
        <li key={i} className="card flex items-center gap-2 !p-2 text-sm">
          <span className="muted w-6 text-center">{i + 1}</span>
          <span className="min-w-0 flex-1 truncate">{f.name} <span className="muted">({fmtBytes(f.size)})</span></span>
          <button className="btn" aria-label="Move up" onClick={() => move(i, -1)}>↑</button>
          <button className="btn" aria-label="Move down" onClick={() => move(i, 1)}>↓</button>
          <button className="btn" aria-label="Remove" onClick={() => setFiles(files.filter((_, k) => k !== i))}>✕</button>
        </li>
      ))}
    </ol>
  );
}

export function MergePdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= files.length) return;
    const next = [...files];
    [next[i], next[j]] = [next[j], next[i]];
    setFiles(next);
  }

  async function merge() {
    setErr("");
    setBusy(true);
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        let src;
        try {
          src = await PDFDocument.load(await f.arrayBuffer());
        } catch {
          throw new Error(`"${f.name}" could not be read. It may be password-protected or damaged.`);
        }
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      download(pdfBlob(await out.save()), "merged.pdf");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not merge the files.");
    }
    setBusy(false);
  }

  return (
    <Stack>
      <Field label="Add PDF files">
        <input type="file" accept="application/pdf" multiple className="input" onChange={(e) => {
          setFiles((p) => [...p, ...Array.from(e.target.files ?? [])]);
          e.target.value = "";
        }} />
      </Field>
      <FileList files={files} setFiles={setFiles} move={move} />
      <ErrorText>{err}</ErrorText>
      <button className="btn btn-primary" disabled={files.length < 2 || busy} onClick={merge}>
        {busy ? "Merging…" : "Merge PDFs"}
      </button>
      {files.length === 1 && <p className="muted text-sm">Add at least one more PDF.</p>}
    </Stack>
  );
}

function parseRanges(input: string, total: number): number[] {
  const out: number[] = [];
  for (const part of input.split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) throw new Error(`"${part}" is not a valid page or range.`);
    const a = +m[1];
    const b = m[2] ? +m[2] : a;
    if (a < 1 || b < a || b > total) throw new Error(`"${part}" is outside 1–${total}.`);
    for (let p = a; p <= b; p++) out.push(p - 1);
  }
  if (!out.length) throw new Error("Enter at least one page.");
  return out;
}

export function SplitPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState(0);
  const [ranges, setRanges] = useState("1");
  const [err, setErr] = useState("");

  async function pick(f: File | undefined) {
    if (!f) return;
    setErr("");
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setTotal(doc.getPageCount());
      setRanges(`1-${doc.getPageCount()}`);
    } catch {
      setFile(null);
      setTotal(0);
      setErr("This PDF could not be read. It may be password-protected or damaged.");
    }
  }

  async function split() {
    if (!file) return;
    setErr("");
    try {
      const idx = parseRanges(ranges, total);
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, idx);
      pages.forEach((p) => out.addPage(p));
      download(pdfBlob(await out.save()), `${baseName(file.name)}-pages.pdf`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not split the file.");
    }
  }

  return (
    <Stack>
      <Field label="PDF file"><input type="file" accept="application/pdf" className="input" onChange={(e) => pick(e.target.files?.[0])} /></Field>
      {file && (
        <>
          <p className="text-sm">{file.name} — {total} page{total === 1 ? "" : "s"}</p>
          <Field label="Pages to keep (example: 1-3, 5, 8-10)"><input className="input" value={ranges} onChange={(e) => setRanges(e.target.value)} /></Field>
          <button className="btn btn-primary" onClick={split}>Extract pages</button>
        </>
      )}
      <ErrorText>{err}</ErrorText>
    </Stack>
  );
}
