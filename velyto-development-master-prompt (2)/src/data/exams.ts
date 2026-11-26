export type ExamPreset = {
  id: string;
  label: string;
  kind: "photo" | "signature";
  width: number;
  height: number;
  maxKB: number;
};

// Typical values only. Always check the current official notification.
export const EXAM_PRESETS: ExamPreset[] = [
  { id: "ssc-photo", label: "SSC photo (100 × 120 px, up to 50 KB)", kind: "photo", width: 100, height: 120, maxKB: 50 },
  { id: "ssc-sign", label: "SSC signature (140 × 60 px, up to 20 KB)", kind: "signature", width: 140, height: 60, maxKB: 20 },
  { id: "bank-photo", label: "Banking photo (200 × 230 px, up to 50 KB)", kind: "photo", width: 200, height: 230, maxKB: 50 },
  { id: "bank-sign", label: "Banking signature (140 × 60 px, up to 20 KB)", kind: "signature", width: 140, height: 60, maxKB: 20 },
  { id: "upsc-photo", label: "UPSC photo (350 × 350 px, up to 300 KB)", kind: "photo", width: 350, height: 350, maxKB: 300 },
  { id: "neet-photo", label: "NEET photo (200 × 230 px, up to 100 KB)", kind: "photo", width: 200, height: 230, maxKB: 100 },
  { id: "jee-photo", label: "JEE Main photo (200 × 230 px, up to 100 KB)", kind: "photo", width: 200, height: 230, maxKB: 100 },
  { id: "jee-sign", label: "JEE Main signature (200 × 80 px, up to 50 KB)", kind: "signature", width: 200, height: 80, maxKB: 50 },
  { id: "rrb-photo", label: "Railway RRB photo (120 × 160 px, up to 70 KB)", kind: "photo", width: 120, height: 160, maxKB: 70 },
  { id: "passport", label: "Passport-style photo (413 × 531 px, up to 200 KB)", kind: "photo", width: 413, height: 531, maxKB: 200 },
];
