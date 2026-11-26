"use client";

import { useEffect, useRef, useState } from "react";
import { EXAM_PRESETS } from "@/data/exams";
import {
  baseName,
  canvasToBlob,
  download,
  ErrorText,
  Field,
  fmtBytes,
  loadImage,
  Row,
  Stack,
} from "./ui";

type Result = { name: string; blob: Blob; before: number; url: string };

function Results({ items }: { items: Result[] }) {
  if (!items.length) return null;
  return (
    <ul className="space-y-2">
      {items.map((r, i) => (
        <li key={i} className="card flex items-center gap-3 !p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.url} alt="" className="h-12 w-12 rounded object-cover" />
          <div className="min-w-0 flex-1 text-sm">
            <div className="truncate font-medium">{r.name}</div>
            <div className="muted">
              {fmtBytes(r.before)} → {fmtBytes(r.blob.size)}
            </div>
          </div>
          <button className="btn" onClick={() => download(r.blob, r.name)}>
            Download
          </button>
        </li>
      ))}
    </ul>
  );
}

function useResults() {
  const [items, setItems] = useState<Result[]>([]);
  const ref = useRef<Result[]>([]);
  useEffect(() => {
    return () => ref.current.forEach((r) => URL.revokeObjectURL(r.url));
  }, []);
  const set = (next: Result[]) => {
    ref.current.forEach((r) => URL.revokeObjectURL(r.url));
    ref.current = next;
    setItems(next);
  };
  return [items, set] as const;
}

export function ImageCompressor() {
  const [quality, setQuality] = useState(0.7);
  const [maxW, setMaxW] = useState(0);
  const [fmt, setFmt] = useState("image/jpeg");
  const [items, setItems] = useResults();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    setBusy(true);
    const out: Result[] = [];
    try {
      for (const f of Array.from(files)) {
        const img = await loadImage(f);
        const scale = maxW > 0 && img.width > maxW ? maxW / img.width : 1;
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const blob = await canvasToBlob(c, fmt, quality);
        const ext = fmt === "image/webp" ? "webp" : "jpg";
        out.push({ name: `${baseName(f.name)}-compressed.${ext}`, blob, before: f.size, url: URL.createObjectURL(blob) });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    }
    setItems(out);
    setBusy(false);
  }

  return (
    <Stack>
      <Row>
        <Field label={`Quality: ${Math.round(quality * 100)}%`}>
          <input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-full" />
        </Field>
        <Field label="Maximum width in px (0 = keep original)">
          <input type="number" min={0} className="input" value={maxW} onChange={(e) => setMaxW(Math.max(0, +e.target.value))} />
        </Field>
        <Field label="Output format">
          <select className="input" value={fmt} onChange={(e) => setFmt(e.target.value)}>
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
          </select>
        </Field>
        <Field label="Images">
          <input type="file" accept="image/*" multiple className="input" onChange={(e) => run(e.target.files)} />
        </Field>
      </Row>
      {busy && <p className="muted text-sm">Working…</p>}
      <ErrorText>{err}</ErrorText>
      <Results items={items} />
    </Stack>
  );
}

export function ExamPhotoResizer() {
  const [presetId, setPresetId] = useState(EXAM_PRESETS[0].id);
  const preset = EXAM_PRESETS.find((p) => p.id === presetId)!;
  const [custom, setCustom] = useState(false);
  const [w, setW] = useState(200);
  const [h, setH] = useState(230);
  const [kb, setKb] = useState(50);
  const [items, setItems] = useResults();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const W = custom ? w : preset.width;
  const H = custom ? h : preset.height;
  const KB = custom ? kb : preset.maxKB;

  async function run(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    setErr("");
    setMsg("");
    try {
      const img = await loadImage(f);
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      // cover-fit: fill the target box, centre-crop the overflow
      const s = Math.max(W / img.width, H / img.height);
      const dw = img.width * s;
      const dh = img.height * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      let q = 0.95;
      let blob = await canvasToBlob(c, "image/jpeg", q);
      while (blob.size > KB * 1024 && q > 0.06) {
        q -= 0.05;
        blob = await canvasToBlob(c, "image/jpeg", q);
      }
      if (blob.size > KB * 1024) {
        setMsg(`Could not get under ${KB} KB at ${W} × ${H}. Result is ${fmtBytes(blob.size)}.`);
      } else {
        setMsg(`Done: ${W} × ${H} px, ${fmtBytes(blob.size)} (limit ${KB} KB).`);
      }
      setItems([{ name: `${baseName(f.name)}-${W}x${H}.jpg`, blob, before: f.size, url: URL.createObjectURL(blob) }]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <Stack>
      <Field label="Preset">
        <select className="input" value={custom ? "custom" : presetId} onChange={(e) => {
          if (e.target.value === "custom") setCustom(true);
          else {
            setCustom(false);
            setPresetId(e.target.value);
          }
        }}>
          {EXAM_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
          <option value="custom">Custom size…</option>
        </select>
      </Field>
      {custom && (
        <div className="grid grid-cols-3 gap-3">
          <Field label="Width (px)"><input type="number" min={10} className="input" value={w} onChange={(e) => setW(Math.max(10, +e.target.value))} /></Field>
          <Field label="Height (px)"><input type="number" min={10} className="input" value={h} onChange={(e) => setH(Math.max(10, +e.target.value))} /></Field>
          <Field label="Max KB"><input type="number" min={5} className="input" value={kb} onChange={(e) => setKb(Math.max(5, +e.target.value))} /></Field>
        </div>
      )}
      <Field label="Photo or signature">
        <input type="file" accept="image/*" className="input" onChange={(e) => run(e.target.files)} />
      </Field>
      <p className="muted text-xs">The image is scaled to fill the box and the overflow is cropped from the centre. Check the preview before uploading to a form.</p>
      {msg && <p className="text-sm font-medium">{msg}</p>}
      <ErrorText>{err}</ErrorText>
      <Results items={items} />
    </Stack>
  );
}

export function ImageCropper() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("image");
  const [ratio, setRatio] = useState("free");
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [cw, setCw] = useState(0);
  const [ch, setCh] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState("");

  async function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    try {
      const i = await loadImage(f);
      setImg(i);
      setName(baseName(f.name));
      setX(0);
      setY(0);
      setCw(i.width);
      setCh(i.height);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open image.");
    }
  }

  function applyRatio(r: string) {
    setRatio(r);
    if (!img || r === "free") return;
    const [a, b] = r.split(":").map(Number);
    let w = img.width;
    let h = Math.round((w * b) / a);
    if (h > img.height) {
      h = img.height;
      w = Math.round((h * a) / b);
    }
    setCw(w);
    setCh(h);
    setX(Math.round((img.width - w) / 2));
    setY(Math.round((img.height - h) / 2));
  }

  const W = img ? Math.min(cw, img.width - x) : 0;
  const H = img ? Math.min(ch, img.height - y) : 0;

  useEffect(() => {
    const c = canvas.current;
    if (!c || !img || W < 1 || H < 1) return;
    c.width = W;
    c.height = H;
    c.getContext("2d")!.drawImage(img, x, y, W, H, 0, 0, W, H);
  }, [img, x, y, W, H]);

  return (
    <Stack>
      <Field label="Image"><input type="file" accept="image/*" className="input" onChange={(e) => pick(e.target.files)} /></Field>
      <ErrorText>{err}</ErrorText>
      {img && (
        <>
          <Field label="Ratio">
            <select className="input" value={ratio} onChange={(e) => applyRatio(e.target.value)}>
              <option value="free">Free (type size below)</option>
              <option value="1:1">1:1</option>
              <option value="4:3">4:3</option>
              <option value="3:4">3:4</option>
              <option value="16:9">16:9</option>
              <option value="9:16">9:16</option>
            </select>
          </Field>
          <p className="muted text-xs">Original: {img.width} × {img.height} px</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="X"><input type="number" min={0} max={img.width - 1} className="input" value={x} onChange={(e) => setX(Math.max(0, Math.min(img.width - 1, +e.target.value)))} /></Field>
            <Field label="Y"><input type="number" min={0} max={img.height - 1} className="input" value={y} onChange={(e) => setY(Math.max(0, Math.min(img.height - 1, +e.target.value)))} /></Field>
            <Field label="Width"><input type="number" min={1} className="input" value={cw} onChange={(e) => { setRatio("free"); setCw(Math.max(1, +e.target.value)); }} /></Field>
            <Field label="Height"><input type="number" min={1} className="input" value={ch} onChange={(e) => { setRatio("free"); setCh(Math.max(1, +e.target.value)); }} /></Field>
          </div>
          <div className="overflow-auto rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <canvas ref={canvas} className="max-h-80 max-w-full" />
          </div>
          <button className="btn btn-primary" onClick={async () => {
            if (canvas.current) download(await canvasToBlob(canvas.current, "image/png"), `${name}-cropped.png`);
          }}>Download PNG ({W} × {H})</button>
        </>
      )}
    </Stack>
  );
}

export function ImageWatermark() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState("image");
  const [text, setText] = useState("© Velyto");
  const [size, setSize] = useState(5);
  const [opacity, setOpacity] = useState(0.5);
  const [color, setColor] = useState("#ffffff");
  const [pos, setPos] = useState("br");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [err, setErr] = useState("");

  async function pick(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    try {
      setImg(await loadImage(f));
      setName(baseName(f.name));
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open image.");
    }
  }

  useEffect(() => {
    const c = canvas.current;
    if (!c || !img) return;
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const fs = Math.max(10, Math.round((img.width * size) / 100));
    ctx.font = `bold ${fs}px sans-serif`;
    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = fs / 8;
    const m = fs;
    ctx.textBaseline = "middle";
    if (pos === "tile") {
      ctx.save();
      ctx.rotate(-Math.PI / 6);
      const tw = ctx.measureText(text).width + fs * 2;
      for (let yy = -img.height; yy < img.height * 2; yy += fs * 4) {
        for (let xx = -img.width; xx < img.width * 2; xx += tw) ctx.fillText(text, xx, yy);
      }
      ctx.restore();
    } else {
      const tw = ctx.measureText(text).width;
      const px = pos.includes("l") ? m : pos.includes("r") ? img.width - tw - m : (img.width - tw) / 2;
      const py = pos.includes("t") ? m : pos.includes("b") ? img.height - m : img.height / 2;
      ctx.fillText(text, px, py);
    }
  }, [img, text, size, opacity, color, pos]);

  return (
    <Stack>
      <Field label="Image"><input type="file" accept="image/*" className="input" onChange={(e) => pick(e.target.files)} /></Field>
      <ErrorText>{err}</ErrorText>
      <Row>
        <Field label="Watermark text"><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Field label="Position">
          <select className="input" value={pos} onChange={(e) => setPos(e.target.value)}>
            <option value="br">Bottom right</option>
            <option value="bl">Bottom left</option>
            <option value="tr">Top right</option>
            <option value="tl">Top left</option>
            <option value="c">Centre</option>
            <option value="tile">Tiled across image</option>
          </select>
        </Field>
        <Field label={`Size: ${size}% of width`}><input type="range" min={2} max={20} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full" /></Field>
        <Field label={`Opacity: ${Math.round(opacity * 100)}%`}><input type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(e) => setOpacity(+e.target.value)} className="w-full" /></Field>
        <Field label="Colour"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-20" /></Field>
      </Row>
      {img && (
        <>
          <div className="overflow-auto rounded-lg border border-slate-200 p-2 dark:border-slate-700"><canvas ref={canvas} className="max-h-96 max-w-full" /></div>
          <button className="btn btn-primary" onClick={async () => {
            if (canvas.current) download(await canvasToBlob(canvas.current, "image/png"), `${name}-watermarked.png`);
          }}>Download PNG</button>
        </>
      )}
    </Stack>
  );
}

export function ImageConverter() {
  const [fmt, setFmt] = useState("image/png");
  const [items, setItems] = useResults();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setErr("");
    const out: Result[] = [];
    const failed: string[] = [];
    for (const f of Array.from(files)) {
      try {
        const img = await loadImage(f);
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d")!;
        if (fmt === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
        }
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(c, fmt, 0.92);
        const ext = fmt === "image/png" ? "png" : fmt === "image/webp" ? "webp" : "jpg";
        out.push({ name: `${baseName(f.name)}.${ext}`, blob, before: f.size, url: URL.createObjectURL(blob) });
      } catch {
        failed.push(f.name);
      }
    }
    if (failed.length) setErr(`Could not open: ${failed.join(", ")}`);
    setItems(out);
    setBusy(false);
  }

  return (
    <Stack>
      <Row>
        <Field label="Convert to">
          <select className="input" value={fmt} onChange={(e) => setFmt(e.target.value)}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
          </select>
        </Field>
        <Field label="Images (many allowed)"><input type="file" accept="image/*" multiple className="input" onChange={(e) => run(e.target.files)} /></Field>
      </Row>
      {busy && <p className="muted text-sm">Converting…</p>}
      <ErrorText>{err}</ErrorText>
      {items.length > 1 && (
        <button className="btn" onClick={() => items.forEach((r, i) => setTimeout(() => download(r.blob, r.name), i * 250))}>
          Download all
        </button>
      )}
      <Results items={items} />
    </Stack>
  );
}
