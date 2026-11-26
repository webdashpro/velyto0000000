"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { canvasToBlob, download, ErrorText, Field, loadImage, Row, Stack } from "./tools/ui";

type Product = { id: number; name: string; price: string; desc: string; image: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

async function shrink(file: File, max = 480): Promise<string> {
  const img = await loadImage(file);
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * s);
  c.height = Math.round(img.height * s);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}

function digits(s: string) {
  return s.replace(/\D/g, "");
}

function buildHtml(shop: string, tagline: string, phone: string, cur: string, items: Product[]): string {
  const wa = (text: string) => `https://wa.me/${digits(phone)}?text=${encodeURIComponent(text)}`;
  const cards = items
    .map((p) => {
      const msg = `Hi ${shop}, I want to order: ${p.name}${p.price ? ` (${cur}${p.price})` : ""}`;
      return `<article class="card" data-name="${esc(p.name.toLowerCase())}">
${p.image ? `<img src="${p.image}" alt="${esc(p.name)}">` : ""}
<div class="body"><h2>${esc(p.name)}</h2>
${p.price ? `<p class="price">${esc(cur)}${esc(p.price)}</p>` : ""}
${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
<a class="btn" href="${esc(wa(msg))}">Order on WhatsApp</a></div></article>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(shop)} — catalogue</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a}
header{background:#2563eb;color:#fff;padding:24px 16px;text-align:center}header h1{margin:0;font-size:1.6rem}header p{margin:6px 0 0;opacity:.9}
.wrap{max-width:960px;margin:0 auto;padding:16px}
input{width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:10px;font-size:1rem;margin-bottom:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.card{background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;display:flex;flex-direction:column}
.card img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}
.body{padding:12px;display:flex;flex-direction:column;gap:6px;flex:1}.body h2{font-size:1rem;margin:0}
.price{font-weight:700;color:#1d4ed8;margin:0}.desc{margin:0;color:#475569;font-size:.9rem}
.btn{margin-top:auto;display:block;text-align:center;background:#16a34a;color:#fff;text-decoration:none;padding:10px;border-radius:10px;font-weight:600}
footer{text-align:center;padding:20px;color:#64748b;font-size:.8rem}
</style></head><body>
<header><h1>${esc(shop)}</h1>${tagline ? `<p>${esc(tagline)}</p>` : ""}</header>
<div class="wrap"><input id="q" type="search" placeholder="Search products" aria-label="Search products">
<div class="grid" id="g">
${cards}
</div></div>
<footer>Made with Velyto Shop</footer>
<script>
document.getElementById('q').addEventListener('input',function(e){var v=e.target.value.toLowerCase();document.querySelectorAll('.card').forEach(function(c){c.style.display=c.getAttribute('data-name').indexOf(v)>-1?'':'none'})});
</script></body></html>`;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

async function makePoster(shop: string, tagline: string, phone: string): Promise<Blob> {
  const W = 1080;
  const H = 1500;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(0, 0, W, 360);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.font = "bold 84px sans-serif";
  const nameLines = wrapText(ctx, shop, W - 160).slice(0, 2);
  nameLines.forEach((l, i) => ctx.fillText(l, W / 2, 170 + i * 96));
  if (tagline) {
    ctx.font = "40px sans-serif";
    ctx.fillText(tagline.slice(0, 60), W / 2, 170 + nameLines.length * 96 + 20);
  }
  const link = `https://wa.me/${digits(phone)}`;
  const qr = await QRCode.toDataURL(link, { width: 640, margin: 1, errorCorrectionLevel: "M" });
  const qi = await loadImage(await (await fetch(qr)).blob());
  ctx.drawImage(qi, (W - 640) / 2, 460, 640, 640);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 64px sans-serif";
  ctx.fillText("Scan to chat on WhatsApp", W / 2, 1200);
  ctx.fillStyle = "#475569";
  ctx.font = "44px sans-serif";
  ctx.fillText(`+${digits(phone)}`, W / 2, 1275);
  ctx.font = "30px sans-serif";
  ctx.fillText("Made with Velyto Shop", W / 2, 1440);
  return canvasToBlob(c, "image/png");
}

export default function ShopBuilder() {
  const [shop, setShop] = useState("");
  const [tagline, setTagline] = useState("");
  const [phone, setPhone] = useState("");
  const [cur, setCur] = useState("₹");
  const [items, setItems] = useState<Product[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (id: number, patch: Partial<Product>) => setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const phoneOk = digits(phone).length >= 8 && digits(phone).length <= 15;
  const basics = shop.trim() && phoneOk;

  function check(needItems: boolean): boolean {
    if (!shop.trim()) return setErr("Enter your shop name."), false;
    if (!phoneOk) return setErr("Enter your WhatsApp number with country code, for example 919876543210."), false;
    if (needItems && !items.some((i) => i.name.trim())) return setErr("Add at least one product with a name."), false;
    setErr("");
    return true;
  }

  return (
    <Stack>
      <Row>
        <Field label="Shop name"><input className="input" value={shop} onChange={(e) => setShop(e.target.value)} maxLength={60} /></Field>
        <Field label="Tagline (optional)"><input className="input" value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={80} /></Field>
        <Field label="WhatsApp number with country code"><input className="input" inputMode="tel" placeholder="919876543210" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
        <Field label="Currency symbol"><input className="input" value={cur} onChange={(e) => setCur(e.target.value)} maxLength={4} /></Field>
      </Row>

      <h2 className="text-lg font-semibold">Products ({items.length})</h2>
      <div className="space-y-3">
        {items.map((p) => (
          <div key={p.id} className="card grid gap-3 sm:grid-cols-[96px_1fr]">
            <div>
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="h-24 w-24 rounded object-cover" />
              ) : (
                <div className="muted grid h-24 w-24 place-items-center rounded border border-dashed border-slate-300 text-xs dark:border-slate-600">No image</div>
              )}
            </div>
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="input" placeholder="Product name" value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} aria-label="Product name" />
                <input className="input" placeholder="Price (number)" inputMode="decimal" value={p.price} onChange={(e) => update(p.id, { price: e.target.value })} aria-label="Price" />
              </div>
              <input className="input" placeholder="Short description (optional)" value={p.desc} onChange={(e) => update(p.id, { desc: e.target.value })} aria-label="Description" />
              <div className="flex flex-wrap items-center gap-2">
                <input type="file" accept="image/*" className="text-sm" aria-label="Product image" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    update(p.id, { image: await shrink(f) });
                  } catch {
                    setErr("That image could not be opened.");
                  }
                }} />
                <button className="btn" onClick={() => setItems((x) => x.filter((i) => i.id !== p.id))}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="btn" onClick={() => setItems((p) => [...p, { id: Date.now() + p.length, name: "", price: "", desc: "", image: "" }])}>+ Add product</button>

      <ErrorText>{err}</ErrorText>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={busy} onClick={() => {
          if (!check(true)) return;
          const html = buildHtml(shop.trim(), tagline.trim(), phone, cur, items.filter((i) => i.name.trim()));
          download(new Blob([html], { type: "text/html" }), `${shop.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "catalogue"}.html`);
        }}>Download catalogue (HTML)</button>
        <button className="btn" disabled={busy || !basics} onClick={async () => {
          if (!check(false)) return;
          setBusy(true);
          try {
            download(await makePoster(shop.trim(), tagline.trim(), phone), "whatsapp-qr-poster.png");
          } catch {
            setErr("Could not create the poster.");
          }
          setBusy(false);
        }}>Download QR poster (PNG)</button>
      </div>
      <div className="muted space-y-1 text-xs">
        <p>The catalogue is one HTML file. Images are embedded, so it works offline. Share the file on WhatsApp, or upload it to any web host to get a link.</p>
        <p>The QR code opens a WhatsApp chat with your number. It does not link to the catalogue file. Nothing here is saved: download before you close the page.</p>
      </div>
    </Stack>
  );
}
