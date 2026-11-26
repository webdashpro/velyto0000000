"use client";

import { useState, type ReactNode } from "react";
import { Field, Row, Stack, Stat } from "./ui";

const inr = (n: number) =>
  isFinite(n) ? n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—";

export function GstCalculator() {
  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState("18");
  const [custom, setCustom] = useState(18);
  const [mode, setMode] = useState<"add" | "remove">("add");
  const r = rate === "custom" ? custom : +rate;
  const base = mode === "add" ? amount : amount / (1 + r / 100);
  const tax = mode === "add" ? (amount * r) / 100 : amount - base;
  const total = base + tax;
  return (
    <Stack>
      <Row>
        <Field label="Amount (₹)"><input type="number" min={0} className="input" value={amount} onChange={(e) => setAmount(+e.target.value)} /></Field>
        <Field label="GST rate">
          <select className="input" value={rate} onChange={(e) => setRate(e.target.value)}>
            {["0", "3", "5", "12", "18", "28"].map((v) => <option key={v} value={v}>{v}%</option>)}
            <option value="custom">Custom…</option>
          </select>
        </Field>
        {rate === "custom" && <Field label="Custom rate (%)"><input type="number" min={0} className="input" value={custom} onChange={(e) => setCustom(+e.target.value)} /></Field>}
        <Field label="Mode">
          <select className="input" value={mode} onChange={(e) => setMode(e.target.value as "add" | "remove")}>
            <option value="add">Add GST to amount</option>
            <option value="remove">Remove GST from amount (amount includes GST)</option>
          </select>
        </Field>
      </Row>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Base amount" value={`₹${inr(base)}`} />
        <Stat label="GST total" value={`₹${inr(tax)}`} />
        <Stat label="CGST / SGST (each)" value={`₹${inr(tax / 2)}`} />
        <Stat label="Final amount" value={`₹${inr(total)}`} />
      </div>
    </Stack>
  );
}

export function EmiCalculator() {
  const [p, setP] = useState(500000);
  const [rate, setRate] = useState(9);
  const [years, setYears] = useState(5);
  const n = Math.round(years * 12);
  const mr = rate / 12 / 100;
  const emi = n <= 0 ? 0 : mr === 0 ? p / n : (p * mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1);
  const total = emi * n;
  let bal = p;
  const rows = Array.from({ length: Math.min(12, n) }, (_, i) => {
    const interest = bal * mr;
    const principal = emi - interest;
    bal -= principal;
    return { m: i + 1, interest, principal, bal: Math.max(0, bal) };
  });
  return (
    <Stack>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Loan amount (₹)"><input type="number" min={0} className="input" value={p} onChange={(e) => setP(+e.target.value)} /></Field>
        <Field label="Interest rate (% per year)"><input type="number" min={0} step="0.1" className="input" value={rate} onChange={(e) => setRate(+e.target.value)} /></Field>
        <Field label="Tenure (years)"><input type="number" min={0.1} step="0.5" className="input" value={years} onChange={(e) => setYears(+e.target.value)} /></Field>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Monthly EMI" value={`₹${inr(emi)}`} />
        <Stat label="Total interest" value={`₹${inr(total - p)}`} />
        <Stat label="Total payment" value={`₹${inr(total)}`} />
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left"><th className="p-1">Month</th><th className="p-1">Principal</th><th className="p-1">Interest</th><th className="p-1">Balance</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.m} className="border-t border-slate-200 dark:border-slate-700"><td className="p-1">{r.m}</td><td className="p-1">{inr(r.principal)}</td><td className="p-1">{inr(r.interest)}</td><td className="p-1">{inr(r.bal)}</td></tr>
            ))}</tbody>
          </table>
          <p className="muted mt-1 text-xs">First {rows.length} months shown.</p>
        </div>
      )}
    </Stack>
  );
}

export function CgpaToPercentage() {
  const [cgpa, setCgpa] = useState(8.2);
  const [mult, setMult] = useState(9.5);
  const [scale, setScale] = useState(10);
  const pct = cgpa * mult;
  const valid = cgpa >= 0 && cgpa <= scale;
  return (
    <Stack>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="CGPA"><input type="number" min={0} step="0.01" className="input" value={cgpa} onChange={(e) => setCgpa(+e.target.value)} /></Field>
        <Field label="Out of"><input type="number" min={1} className="input" value={scale} onChange={(e) => setScale(+e.target.value)} /></Field>
        <Field label="Multiplier (CBSE = 9.5)"><input type="number" min={0} step="0.1" className="input" value={mult} onChange={(e) => setMult(+e.target.value)} /></Field>
      </div>
      {valid ? <Stat label="Percentage" value={`${pct.toFixed(2)}%`} /> : <p className="text-sm text-red-600 dark:text-red-400">CGPA must be between 0 and {scale}.</p>}
      <p className="muted text-xs">Formula: CGPA × multiplier. For the reverse, divide a percentage by the multiplier.</p>
    </Stack>
  );
}

export function PercentageCalculator() {
  const [mode, setMode] = useState("of");
  const [a, setA] = useState(20);
  const [b, setB] = useState(500);
  let result = "";
  if (mode === "of") result = `${a}% of ${b} = ${((a / 100) * b).toLocaleString("en-IN", { maximumFractionDigits: 4 })}`;
  if (mode === "is") result = b === 0 ? "Second number cannot be 0." : `${a} is ${((a / b) * 100).toLocaleString("en-IN", { maximumFractionDigits: 4 })}% of ${b}`;
  if (mode === "change") result = a === 0 ? "Old value cannot be 0." : `Change from ${a} to ${b} = ${(((b - a) / a) * 100).toLocaleString("en-IN", { maximumFractionDigits: 4 })}%`;
  const labels: Record<string, [string, string]> = {
    of: ["Percentage", "Number"],
    is: ["Number", "Total"],
    change: ["Old value", "New value"],
  };
  return (
    <Stack>
      <Field label="Question">
        <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="of">What is X% of Y?</option>
          <option value="is">X is what percent of Y?</option>
          <option value="change">Percentage change from X to Y</option>
        </select>
      </Field>
      <Row>
        <Field label={labels[mode][0]}><input type="number" className="input" value={a} onChange={(e) => setA(+e.target.value)} /></Field>
        <Field label={labels[mode][1]}><input type="number" className="input" value={b} onChange={(e) => setB(+e.target.value)} /></Field>
      </Row>
      <p className="text-lg font-semibold">{result}</p>
    </Stack>
  );
}

const UNITS: Record<string, Record<string, number>> = {
  Length: { Metre: 1, Kilometre: 1000, Centimetre: 0.01, Millimetre: 0.001, Mile: 1609.344, Yard: 0.9144, Foot: 0.3048, Inch: 0.0254 },
  Weight: { Kilogram: 1, Gram: 0.001, Milligram: 0.000001, Tonne: 1000, Pound: 0.45359237, Ounce: 0.028349523125 },
  Area: { "Square metre": 1, "Square kilometre": 1e6, "Square foot": 0.09290304, "Square yard": 0.83612736, Acre: 4046.8564224, Hectare: 10000 },
  Volume: { Litre: 1, Millilitre: 0.001, "Cubic metre": 1000, Gallon: 3.785411784, "Cup (US)": 0.2365882365 },
  Speed: { "Metre/second": 1, "Kilometre/hour": 1 / 3.6, "Mile/hour": 0.44704, Knot: 0.514444 },
};

export function UnitConverter() {
  const [type, setType] = useState("Length");
  const [value, setValue] = useState(1);
  const keys = type === "Temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(UNITS[type]);
  const [from, setFrom] = useState("Metre");
  const [to, setTo] = useState("Foot");
  const f = keys.includes(from) ? from : keys[0];
  const t = keys.includes(to) ? to : keys[1];
  let out: number;
  if (type === "Temperature") {
    const c = f === "Celsius" ? value : f === "Fahrenheit" ? ((value - 32) * 5) / 9 : value - 273.15;
    out = t === "Celsius" ? c : t === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15;
  } else {
    out = (value * UNITS[type][f]) / UNITS[type][t];
  }
  return (
    <Stack>
      <Field label="Type">
        <select className="input" value={type} onChange={(e) => { setType(e.target.value); setFrom(""); setTo(""); }}>
          {[...Object.keys(UNITS), "Temperature"].map((k) => <option key={k}>{k}</option>)}
        </select>
      </Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Value"><input type="number" className="input" value={value} onChange={(e) => setValue(+e.target.value)} /></Field>
        <Field label="From"><select className="input" value={f} onChange={(e) => setFrom(e.target.value)}>{keys.map((k) => <option key={k}>{k}</option>)}</select></Field>
        <Field label="To"><select className="input" value={t} onChange={(e) => setTo(e.target.value)}>{keys.map((k) => <option key={k}>{k}</option>)}</select></Field>
      </div>
      <p className="text-lg font-semibold">{value} {f} = {Number(out.toPrecision(6)).toLocaleString("en-US", { maximumSignificantDigits: 6 })} {t}</p>
    </Stack>
  );
}

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function AgeCalculator() {
  const [dob, setDob] = useState("");
  const [asOn, setAsOn] = useState(() => toISO(new Date()));
  let body: ReactNode = <p className="muted text-sm">Enter a date of birth.</p>;
  if (dob) {
    const b = new Date(dob + "T00:00:00");
    const n = new Date(asOn + "T00:00:00");
    if (isNaN(b.getTime()) || isNaN(n.getTime())) body = <p className="text-sm text-red-600">Invalid date.</p>;
    else if (b > n) body = <p className="text-sm text-red-600 dark:text-red-400">Date of birth is after the &quot;as on&quot; date.</p>;
    else {
      let y = n.getFullYear() - b.getFullYear();
      let m = n.getMonth() - b.getMonth();
      let d = n.getDate() - b.getDate();
      if (d < 0) {
        m -= 1;
        d += new Date(n.getFullYear(), n.getMonth(), 0).getDate();
      }
      if (m < 0) {
        y -= 1;
        m += 12;
      }
      const totalDays = Math.round((n.getTime() - b.getTime()) / 86400000);
      let next = new Date(n.getFullYear(), b.getMonth(), b.getDate());
      if (next < n) next = new Date(n.getFullYear() + 1, b.getMonth(), b.getDate());
      const toNext = Math.round((next.getTime() - n.getTime()) / 86400000);
      body = (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Age" value={`${y}y ${m}m ${d}d`} />
          <Stat label="Total days lived" value={totalDays.toLocaleString("en-IN")} />
          <Stat label="Days to next birthday" value={String(toNext)} />
        </div>
      );
    }
  }
  return (
    <Stack>
      <Row>
        <Field label="Date of birth"><input type="date" className="input" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
        <Field label="As on"><input type="date" className="input" value={asOn} onChange={(e) => setAsOn(e.target.value)} /></Field>
      </Row>
      {body}
    </Stack>
  );
}

export function BmiCalculator() {
  const [h, setH] = useState(170);
  const [w, setW] = useState(65);
  const bmi = h > 0 ? w / Math.pow(h / 100, 2) : 0;
  const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
  return (
    <Stack>
      <Row>
        <Field label="Height (cm)"><input type="number" min={50} className="input" value={h} onChange={(e) => setH(+e.target.value)} /></Field>
        <Field label="Weight (kg)"><input type="number" min={1} className="input" value={w} onChange={(e) => setW(+e.target.value)} /></Field>
      </Row>
      {bmi > 0 && isFinite(bmi) && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="BMI" value={bmi.toFixed(1)} />
          <Stat label="Range (WHO adult)" value={cat} />
        </div>
      )}
      <p className="muted text-xs">Ranges: under 18.5 underweight, 18.5–24.9 normal, 25–29.9 overweight, 30+ obese. For adults only.</p>
    </Stack>
  );
}
