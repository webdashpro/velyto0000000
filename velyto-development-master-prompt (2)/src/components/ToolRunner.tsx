"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => <p className="muted text-sm">Loading tool…</p>;

const MAP: Record<string, ComponentType> = {
  "image-compressor": dynamic(() => import("./tools/imageTools").then((m) => m.ImageCompressor), { ssr: false, loading }),
  "exam-photo-resizer": dynamic(() => import("./tools/imageTools").then((m) => m.ExamPhotoResizer), { ssr: false, loading }),
  "image-cropper": dynamic(() => import("./tools/imageTools").then((m) => m.ImageCropper), { ssr: false, loading }),
  "image-watermark": dynamic(() => import("./tools/imageTools").then((m) => m.ImageWatermark), { ssr: false, loading }),
  "image-converter": dynamic(() => import("./tools/imageTools").then((m) => m.ImageConverter), { ssr: false, loading }),
  "image-to-pdf": dynamic(() => import("./tools/pdfTools").then((m) => m.ImageToPdf), { ssr: false, loading }),
  "merge-pdf": dynamic(() => import("./tools/pdfTools").then((m) => m.MergePdf), { ssr: false, loading }),
  "split-pdf": dynamic(() => import("./tools/pdfTools").then((m) => m.SplitPdf), { ssr: false, loading }),
  "gst-calculator": dynamic(() => import("./tools/calcTools").then((m) => m.GstCalculator), { ssr: false, loading }),
  "emi-calculator": dynamic(() => import("./tools/calcTools").then((m) => m.EmiCalculator), { ssr: false, loading }),
  "cgpa-to-percentage": dynamic(() => import("./tools/calcTools").then((m) => m.CgpaToPercentage), { ssr: false, loading }),
  "percentage-calculator": dynamic(() => import("./tools/calcTools").then((m) => m.PercentageCalculator), { ssr: false, loading }),
  "unit-converter": dynamic(() => import("./tools/calcTools").then((m) => m.UnitConverter), { ssr: false, loading }),
  "age-calculator": dynamic(() => import("./tools/calcTools").then((m) => m.AgeCalculator), { ssr: false, loading }),
  "bmi-calculator": dynamic(() => import("./tools/calcTools").then((m) => m.BmiCalculator), { ssr: false, loading }),
  "qr-code-generator": dynamic(() => import("./tools/everydayTools").then((m) => m.QrCodeGenerator), { ssr: false, loading }),
  "password-generator": dynamic(() => import("./tools/everydayTools").then((m) => m.PasswordGenerator), { ssr: false, loading }),
  "text-to-speech": dynamic(() => import("./tools/everydayTools").then((m) => m.TextToSpeech), { ssr: false, loading }),
  stopwatch: dynamic(() => import("./tools/everydayTools").then((m) => m.Stopwatch), { ssr: false, loading }),
  "todo-list": dynamic(() => import("./tools/everydayTools").then((m) => m.TodoList), { ssr: false, loading }),
  "json-formatter": dynamic(() => import("./tools/devTools").then((m) => m.JsonFormatter), { ssr: false, loading }),
  "base64-encoder-decoder": dynamic(() => import("./tools/devTools").then((m) => m.Base64Tool), { ssr: false, loading }),
  "jwt-decoder": dynamic(() => import("./tools/devTools").then((m) => m.JwtDecoder), { ssr: false, loading }),
  "regex-tester": dynamic(() => import("./tools/devTools").then((m) => m.RegexTester), { ssr: false, loading }),
  "markdown-preview": dynamic(() => import("./tools/devTools").then((m) => m.MarkdownPreview), { ssr: false, loading }),
  "diff-checker": dynamic(() => import("./tools/devTools").then((m) => m.DiffChecker), { ssr: false, loading }),
  "css-html-minifier": dynamic(() => import("./tools/devTools").then((m) => m.Minifier), { ssr: false, loading }),
  "csv-viewer": dynamic(() => import("./tools/devTools").then((m) => m.CsvViewer), { ssr: false, loading }),
  "text-analyzer": dynamic(() => import("./tools/textTools").then((m) => m.TextAnalyzer), { ssr: false, loading }),
  "case-converter": dynamic(() => import("./tools/textTools").then((m) => m.CaseConverter), { ssr: false, loading }),
  "color-converter": dynamic(() => import("./tools/textTools").then((m) => m.ColorConverter), { ssr: false, loading }),
  "video-to-image": dynamic(() => import("./tools/mediaTools").then((m) => m.VideoToImage), { ssr: false, loading }),
  "image-to-video": dynamic(() => import("./tools/mediaTools").then((m) => m.ImageToVideo), { ssr: false, loading }),
  "audio-recorder": dynamic(() => import("./tools/mediaTools").then((m) => m.AudioRecorder), { ssr: false, loading }),
};

export default function ToolRunner({ slug }: { slug: string }) {
  const C = MAP[slug];
  if (!C) return <p>This tool is not available.</p>;
  return <C />;
}
