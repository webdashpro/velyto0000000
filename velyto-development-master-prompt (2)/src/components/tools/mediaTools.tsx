"use client";

import { useEffect, useRef, useState } from "react";
import { baseName, canvasToBlob, download, ErrorText, Field, loadImage, Row, Stack } from "./ui";

type Frame = { name: string; blob: Blob; url: string };

export function VideoToImage() {
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState("");
  const [name, setName] = useState("video");
  const [frames, setFrames] = useState<Frame[]>([]);
  const [every, setEvery] = useState(2);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);

  async function grab(label: string) {
    const v = video.current;
    if (!v || !v.videoWidth) throw new Error("Video is not ready yet.");
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    const blob = await canvasToBlob(c, "image/png");
    return { name: `${name}-${label}.png`, blob, url: URL.createObjectURL(blob) };
  }

  async function capture() {
    try {
      const v = video.current!;
      const f = await grab(`${v.currentTime.toFixed(2)}s`);
      setFrames((p) => [...p, f]);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Capture failed.");
    }
  }

  async function auto() {
    const v = video.current;
    if (!v || !isFinite(v.duration)) return;
    setBusy(true);
    setErr("");
    const out: Frame[] = [];
    try {
      v.pause();
      for (let t = 0; t <= v.duration && out.length < 60; t += Math.max(0.1, every)) {
        await new Promise<void>((res) => {
          const done = () => { v.removeEventListener("seeked", done); res(); };
          v.addEventListener("seeked", done);
          v.currentTime = Math.min(t, v.duration);
        });
        out.push(await grab(`${t.toFixed(1)}s`));
      }
      setFrames((p) => [...p, ...out]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Capture failed.");
    }
    setBusy(false);
  }

  return (
    <Stack>
      <Field label="Video file">
        <input type="file" accept="video/*" className="input" onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setSrc(URL.createObjectURL(f));
          setName(baseName(f.name));
          setFrames([]);
          setErr("");
        }} />
      </Field>
      {src && (
        <>
          <video ref={video} src={src} controls className="max-h-80 w-full rounded-lg bg-black" onError={() => setErr("Your browser cannot play this video format.")} />
          <div className="flex flex-wrap items-end gap-3">
            <button className="btn btn-primary" onClick={capture}>Capture current frame</button>
            <div className="flex items-end gap-2">
              <Field label="Every (seconds)"><input type="number" min={0.1} step={0.5} className="input !w-24" value={every} onChange={(e) => setEvery(+e.target.value)} /></Field>
              <button className="btn" disabled={busy} onClick={auto}>{busy ? "Capturing…" : "Capture whole video (max 60)"}</button>
            </div>
          </div>
        </>
      )}
      <ErrorText>{err}</ErrorText>
      {frames.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {frames.map((f, i) => (
            <div key={i} className="card !p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt="" className="w-full rounded" />
              <button className="btn mt-2 w-full" onClick={() => download(f.blob, f.name)}>Download</button>
            </div>
          ))}
        </div>
      )}
    </Stack>
  );
}

function pickMime(): string {
  const list = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return list.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
}

export function ImageToVideo() {
  const [files, setFiles] = useState<File[]>([]);
  const [secs, setSecs] = useState(2);
  const [dim, setDim] = useState("1280x720");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [err, setErr] = useState("");
  const [video, setVideo] = useState<{ url: string; ext: string } | null>(null);

  async function make() {
    setErr("");
    setVideo(null);
    if (typeof MediaRecorder === "undefined") {
      setErr("Your browser does not support video recording.");
      return;
    }
    setBusy(true);
    try {
      const imgs = await Promise.all(files.map(loadImage));
      const [W, H] = dim.split("x").map(Number);
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d")!;
      const draw = (img: HTMLImageElement) => {
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, W, H);
        const s = Math.min(W / img.width, H / img.height);
        ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
      };
      draw(imgs[0]);
      const mime = pickMime();
      const stream = c.captureStream(30);
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise<void>((res) => (rec.onstop = () => res()));
      rec.start(250);
      for (let i = 0; i < imgs.length; i++) {
        setProgress(`Recording image ${i + 1} of ${imgs.length}…`);
        const end = performance.now() + secs * 1000;
        while (performance.now() < end) {
          draw(imgs[i]);
          await new Promise((r) => setTimeout(r, 33));
        }
      }
      rec.stop();
      await stopped;
      stream.getTracks().forEach((t) => t.stop());
      const type = rec.mimeType || mime || "video/webm";
      const blob = new Blob(chunks, { type });
      setVideo({ url: URL.createObjectURL(blob), ext: type.includes("mp4") ? "mp4" : "webm" });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not create the video.");
    }
    setProgress("");
    setBusy(false);
  }

  return (
    <Stack>
      <Row>
        <Field label="Images (in order of selection)">
          <input type="file" accept="image/*" multiple className="input" onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setVideo(null); }} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Seconds per image"><input type="number" min={1} max={30} className="input" value={secs} onChange={(e) => setSecs(Math.max(1, +e.target.value))} /></Field>
          <Field label="Size">
            <select className="input" value={dim} onChange={(e) => setDim(e.target.value)}>
              <option value="1280x720">1280 × 720</option>
              <option value="1920x1080">1920 × 1080</option>
              <option value="720x1280">720 × 1280 (vertical)</option>
              <option value="1080x1080">1080 × 1080 (square)</option>
            </select>
          </Field>
        </div>
      </Row>
      <p className="muted text-xs">{files.length} image{files.length === 1 ? "" : "s"} selected. Video length: about {files.length * secs} seconds. Keep this tab open while recording.</p>
      <button className="btn btn-primary" disabled={!files.length || busy} onClick={make}>{busy ? progress || "Working…" : "Create video"}</button>
      <ErrorText>{err}</ErrorText>
      {video && (
        <div className="space-y-3">
          <video src={video.url} controls className="max-h-80 w-full rounded-lg bg-black" />
          <a className="btn btn-primary" href={video.url} download={`slideshow.${video.ext}`}>Download .{video.ext}</a>
        </div>
      )}
    </Stack>
  );
}

export function AudioRecorder() {
  const [state, setState] = useState<"idle" | "recording">("idle");
  const [secs, setSecs] = useState(0);
  const [clip, setClip] = useState<{ url: string; ext: string } | null>(null);
  const [err, setErr] = useState("");
  const rec = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    rec.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  async function start() {
    setErr("");
    setClip(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErr("Your browser does not support audio recording.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = r.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type });
        setClip({ url: URL.createObjectURL(blob), ext: type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm" });
      };
      r.start();
      rec.current = r;
      setSecs(0);
      setState("recording");
      timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } catch {
      setErr("Microphone access was blocked or no microphone was found. Allow access in your browser and try again.");
    }
  }

  function stop() {
    if (timer.current) clearInterval(timer.current);
    rec.current?.stop();
    setState("idle");
  }

  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <Stack>
      <p className="text-center font-mono text-4xl font-semibold">{mm}:{ss}</p>
      <div className="flex justify-center">
        {state === "idle" ? <button className="btn btn-primary" onClick={start}>● Record</button> : <button className="btn" onClick={stop}>■ Stop</button>}
      </div>
      <ErrorText>{err}</ErrorText>
      {clip && (
        <div className="space-y-3">
          <audio src={clip.url} controls className="w-full" />
          <a className="btn btn-primary" href={clip.url} download={`recording.${clip.ext}`}>Download .{clip.ext}</a>
        </div>
      )}
    </Stack>
  );
}
