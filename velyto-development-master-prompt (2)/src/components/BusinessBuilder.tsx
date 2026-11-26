"use client";

import { useState } from "react";
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import { download, ErrorText, Field, Row, Stack } from "./tools/ui";

type DocType = "invoice" | "bill" | "quotation" | "receipt" | "expense";
type Item = { id: number; desc: string; qty: number; rate: number };

const TYPES: Record<DocType, { title: string; from: string; to: string | null; secondDate: string | null }> = {
  invoice: { title: "INVOICE", from: "From", to: "Bill to", secondDate: "Due date" },
  bill: { title: "BILL", from: "From", to: "Bill to", secondDate: "Due date" },
  quotation: { title: "QUOTATION", from: "From", to: "Prepared for", secondDate: "Valid until" },
  receipt: { title: "RECEIPT", from: "Received by", to: "Received from", secondDate: null },
  expense: { title: "EXPENSE REPORT", from: "Submitted by", to: null, secondDate: null },
};

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function pretty(s: string) {
  if (!s) return "";
  return new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Standard PDF fonts only support Latin characters. Replace anything else.
function safe(s: string): string {
  return Array.from(s.replace(/₹/g, "Rs. "))
    .map((c) => {
      const code = c.codePointAt(0)!;
      if (c === "\n") return " ";
      return code <= 255 || c === "€" ? c : "?";
    })
    .join("");
}

function wrap(font: PDFFont, text: string, size: number, maxW: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of safe(text).split(/\s+/).filter(Boolean)) {
    const t = cur ? `${cur} ${w}` : w;
    if (font.widthOfTextAtSize(t, size) > maxW && cur) {
      out.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) out.push(cur);
  return out.length ? out : [""];
}

const money = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function BusinessBuilder() {
  const now = new Date();
  const [type, setType] = useState<DocType>("invoice");
  const [fromName, setFromName] = useState("");
  const [fromInfo, setFromInfo] = useState("");
  const [toName, setToName] = useState("");
  const [toInfo, setToInfo] = useState("");
  const [number, setNumber] = useState("INV-001");
  const [date, setDate] = useState(iso(now));
  const [second, setSecond] = useState(iso(addDays(now, 14)));
  const [cur, setCur] = useState("Rs.");
  const [tax, setTax] = useState(0);
  const [taxLabel, setTaxLabel] = useState("GST");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<Item[]>([{ id: 1, desc: "Sample item", qty: 1, rate: 1000 }]);
  const [err, setErr] = useState("");

  const t = TYPES[type];
  const sub = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const taxAmt = (sub * tax) / 100;
  const total = sub + taxAmt;

  function changeType(next: DocType) {
    setType(next);
    const prefix = { invoice: "INV", bill: "BILL", quotation: "QUO", receipt: "REC", expense: "EXP" }[next];
    setNumber(`${prefix}-001`);
    if (next === "quotation") setSecond(iso(addDays(new Date(date + "T00:00:00"), 14)));
    if (next === "invoice" || next === "bill") setSecond(iso(addDays(new Date(date + "T00:00:00"), 14)));
  }

  function changeDate(v: string) {
    setDate(v);
    if (v && t.secondDate) setSecond(iso(addDays(new Date(v + "T00:00:00"), 14)));
  }

  async function makePdf() {
    setErr("");
    if (!fromName.trim()) return setErr(`Enter the "${t.from}" name.`);
    if (t.to && !toName.trim()) return setErr(`Enter the "${t.to}" name.`);
    if (!items.some((i) => i.desc.trim())) return setErr("Add at least one line item.");
    if (t.secondDate && second && second < date) return setErr(`${t.secondDate} cannot be before the document date.`);
    try {
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const blue = rgb(0.145, 0.388, 0.922);
      const grey = rgb(0.4, 0.45, 0.52);
      const dark = rgb(0.06, 0.09, 0.16);
      const W = 595.28;
      const H = 841.89;
      const M = 48;
      let page = pdf.addPage([W, H]);
      let y = H - M;
      const text = (s: string, x: number, yy: number, size = 10, f = font, color = dark) =>
        page.drawText(safe(s), { x, y: yy, size, font: f, color });
      const right = (s: string, xr: number, yy: number, size = 10, f = font, color = dark) =>
        page.drawText(safe(s), { x: xr - f.widthOfTextAtSize(safe(s), size), y: yy, size, font: f, color });

      text(t.title, M, y - 20, 24, bold, blue);
      right(`No. ${number}`, W - M, y - 8, 10, bold);
      right(`Date: ${pretty(date)}`, W - M, y - 22);
      if (t.secondDate && second) right(`${t.secondDate}: ${pretty(second)}`, W - M, y - 36);
      y -= 70;

      const block = (label: string, name: string, info: string, x: number, width: number) => {
        let yy = y;
        text(label.toUpperCase(), x, yy, 8, bold, grey);
        yy -= 14;
        text(name, x, yy, 11, bold);
        for (const line of info.split("\n").filter((l) => l.trim())) {
          for (const w of wrap(font, line, 9.5, width)) {
            yy -= 13;
            text(w, x, yy, 9.5);
          }
        }
        return yy;
      };
      const a = block(t.from, fromName, fromInfo, M, 220);
      const b = t.to ? block(t.to, toName, toInfo, W / 2 + 10, 220) : y;
      y = Math.min(a, b) - 30;

      const colQty = W - M - 170;
      const colRate = W - M - 90;
      const header = () => {
        page.drawRectangle({ x: M, y: y - 6, width: W - M * 2, height: 22, color: blue });
        text("Description", M + 8, y, 9.5, bold, rgb(1, 1, 1));
        right("Qty", colQty + 30, y, 9.5, bold, rgb(1, 1, 1));
        right("Rate", colRate + 40, y, 9.5, bold, rgb(1, 1, 1));
        right("Amount", W - M - 8, y, 9.5, bold, rgb(1, 1, 1));
        y -= 26;
      };
      header();
      for (const it of items.filter((i) => i.desc.trim())) {
        const lines = wrap(font, it.desc, 10, colQty - M - 30);
        const h = lines.length * 13 + 8;
        if (y - h < 110) {
          page = pdf.addPage([W, H]);
          y = H - M;
          header();
        }
        lines.forEach((l, i) => text(l, M + 8, y - i * 13));
        right(String(it.qty), colQty + 30, y);
        right(money(it.rate), colRate + 40, y);
        right(money(it.qty * it.rate), W - M - 8, y);
        y -= h;
        page.drawLine({ start: { x: M, y: y + 4 }, end: { x: W - M, y: y + 4 }, thickness: 0.5, color: rgb(0.85, 0.88, 0.92) });
      }

      if (y < 170) {
        page = pdf.addPage([W, H]);
        y = H - M;
      }
      y -= 14;
      const label = (s: string, v: string, f = font, size = 10) => {
        right(s, W - M - 120, y, size, f, grey);
        right(v, W - M - 8, y, size, f);
        y -= 16;
      };
      label("Subtotal", `${cur} ${money(sub)}`);
      if (tax > 0) label(`${taxLabel} (${tax}%)`, `${cur} ${money(taxAmt)}`);
      page.drawLine({ start: { x: W - M - 220, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 1, color: blue });
      y -= 4;
      label("Total", `${cur} ${money(total)}`, bold, 12);

      if (notes.trim()) {
        y -= 20;
        if (y < 90) {
          page = pdf.addPage([W, H]);
          y = H - M;
        }
        text("NOTES", M, y, 8, bold, grey);
        for (const line of notes.split("\n")) {
          for (const w of wrap(font, line, 9.5, W - M * 2)) {
            y -= 13;
            if (y < 50) {
              page = pdf.addPage([W, H]);
              y = H - M;
            }
            text(w, M, y, 9.5);
          }
        }
      }
      const bytes = await pdf.save();
      download(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), `${t.title.toLowerCase().replace(/\s+/g, "-")}-${number.replace(/[^A-Za-z0-9-]/g, "")}.pdf`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not create the PDF.");
    }
  }

  const upd = (id: number, patch: Partial<Item>) => setItems((p) => p.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <Stack>
      <Row>
        <Field label="Document type">
          <select className="input" value={type} onChange={(e) => changeType(e.target.value as DocType)}>
            <option value="invoice">Invoice</option>
            <option value="bill">Bill</option>
            <option value="quotation">Quotation</option>
            <option value="receipt">Receipt</option>
            <option value="expense">Expense report</option>
          </select>
        </Field>
        <Field label="Number"><input className="input" value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
        <Field label="Date"><input type="date" className="input" value={date} onChange={(e) => changeDate(e.target.value)} /></Field>
        {t.secondDate && <Field label={t.secondDate}><input type="date" className="input" min={date} value={second} onChange={(e) => setSecond(e.target.value)} /></Field>}
      </Row>
      <Row>
        <div className="space-y-2">
          <Field label={`${t.from} — name`}><input className="input" value={fromName} onChange={(e) => setFromName(e.target.value)} /></Field>
          <Field label="Address, phone, GSTIN (optional)"><textarea className="input !font-sans" rows={3} value={fromInfo} onChange={(e) => setFromInfo(e.target.value)} /></Field>
        </div>
        {t.to && (
          <div className="space-y-2">
            <Field label={`${t.to} — name`}><input className="input" value={toName} onChange={(e) => setToName(e.target.value)} /></Field>
            <Field label="Address, phone (optional)"><textarea className="input !font-sans" rows={3} value={toInfo} onChange={(e) => setToInfo(e.target.value)} /></Field>
          </div>
        )}
      </Row>

      <div>
        <h2 className="mb-2 text-sm font-semibold">{type === "expense" ? "Expenses" : "Items"}</h2>
        <div className="space-y-2">
          {items.map((i) => (
            <div key={i.id} className="grid grid-cols-[1fr_64px_96px_auto] gap-2">
              <input className="input" placeholder="Description" value={i.desc} onChange={(e) => upd(i.id, { desc: e.target.value })} aria-label="Description" />
              <input type="number" min={0} className="input" value={i.qty} onChange={(e) => upd(i.id, { qty: Math.max(0, +e.target.value) })} aria-label="Quantity" />
              <input type="number" min={0} step="0.01" className="input" value={i.rate} onChange={(e) => upd(i.id, { rate: Math.max(0, +e.target.value) })} aria-label="Rate" />
              <button className="btn" aria-label="Remove item" disabled={items.length === 1} onClick={() => setItems((p) => p.filter((x) => x.id !== i.id))}>✕</button>
            </div>
          ))}
        </div>
        <button className="btn mt-2" onClick={() => setItems((p) => [...p, { id: Date.now(), desc: "", qty: 1, rate: 0 }])}>+ Add line</button>
        <p className="muted mt-1 text-xs">Columns: description, quantity, rate per unit.</p>
      </div>

      <Row>
        <Field label="Currency label">
          <select className="input" value={cur} onChange={(e) => setCur(e.target.value)}>
            <option value="Rs.">Rs. (Indian rupee)</option>
            <option value="$">$</option>
            <option value="€">€</option>
            <option value="£">£</option>
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tax name"><input className="input" value={taxLabel} onChange={(e) => setTaxLabel(e.target.value)} /></Field>
          <Field label="Tax %"><input type="number" min={0} max={100} step="0.5" className="input" value={tax} onChange={(e) => setTax(Math.max(0, +e.target.value))} /></Field>
        </div>
      </Row>
      <Field label="Notes (payment details, terms)"><textarea className="input !font-sans" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>

      <div className="card">
        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{cur} {money(sub)}</span></div>
        {tax > 0 && <div className="flex justify-between text-sm"><span>{taxLabel} ({tax}%)</span><span>{cur} {money(taxAmt)}</span></div>}
        <div className="mt-1 flex justify-between text-lg font-bold"><span>Total</span><span>{cur} {money(total)}</span></div>
      </div>

      <ErrorText>{err}</ErrorText>
      <button className="btn btn-primary" onClick={makePdf}>Download PDF</button>
      <p className="muted text-xs">PDF text supports Latin characters only. Other scripts (for example Hindi) will show as “?”. Nothing is saved or uploaded.</p>
    </Stack>
  );
}
