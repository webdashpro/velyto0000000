import Link from "next/link";
import ToolCard from "@/components/ToolCard";
import { getTool, TOOLS } from "@/data/tools";
import { GUIDES } from "@/data/guides";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto — free browser tools, no sign-up",
  description:
    "34 free tools for images, PDFs, calculators, developers and students. Everything runs in your browser. No account, no ads.",
  path: "/",
});

const PRODUCTS = [
  { name: "Velyto Tools", href: "/tools/", text: "34 tools: image, PDF, calculators, developer and text utilities." },
  { name: "Velyto Media", href: "/media/", text: "Video to image, image to video, batch image converter and audio recorder." },
  { name: "Velyto Shop", href: "/shop/", text: "Build a WhatsApp product catalogue. Download it as one HTML file plus a QR poster." },
  { name: "Velyto Study", href: "/study/", text: "Notes, flashcards, quiz, Pomodoro timer, planner and resume builder." },
  { name: "Velyto Business", href: "/business/", text: "Invoices, bills, quotations, receipts and expense reports as PDF." },
];

const POPULAR = ["image-compressor", "image-to-pdf", "merge-pdf", "exam-photo-resizer", "gst-calculator", "qr-code-generator"];

export default function HomePage() {
  const popular = POPULAR.map((s) => getTool(s)!).filter(Boolean);
  return (
    <>
      <section className="bg-gradient-to-b from-blue-50 to-white dark:from-[#0f1a33] dark:to-[#0b1220]">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:py-24">
          <p className="mb-3 text-sm font-semibold text-blue-600 dark:text-blue-400">Free · No account · Works in your browser</p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Everyday tools that run on your device
          </h1>
          <p className="muted mx-auto mt-4 max-w-2xl text-lg">
            Compress images, merge PDFs, resize exam photos, make invoices and more. Your files are processed in the browser and are not uploaded.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tools/" className="btn btn-primary !min-h-11 !px-6">Browse all {TOOLS.length} tools</Link>
            <Link href="/tools/exam-photo-resizer/" className="btn !min-h-11 !px-6">Resize an exam photo</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            [String(TOOLS.length), "tools"],
            ["5", "products"],
            ["0", "accounts needed"],
            ["0", "files uploaded"],
          ].map(([n, l]) => (
            <div key={l} className="card text-center">
              <dt className="muted order-2 text-sm">{l}</dt>
              <dd className="text-3xl font-bold text-blue-600 dark:text-blue-400">{n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="mb-6 text-2xl font-bold">Five products, one site</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <Link key={p.href} href={p.href} className="card block transition hover:border-blue-400 dark:hover:border-blue-500">
              <h3 className="mb-1 font-semibold">{p.name}</h3>
              <p className="muted text-sm">{p.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-6 text-2xl font-bold">Popular tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((t) => <ToolCard key={t.slug} tool={t} />)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <h2 className="mb-6 text-2xl font-bold">Guides</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}/`} className="card block hover:border-blue-400 dark:hover:border-blue-500">
              <h3 className="mb-1 font-semibold">{g.title}</h3>
              <p className="muted text-sm">{g.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-2xl bg-blue-600 p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Free, and it stays free</h2>
          <p className="mx-auto mt-2 max-w-xl text-blue-100">No ads, no sign-up and no paid plans. Pick a tool and start.</p>
          <Link href="/tools/" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-white px-6 text-sm font-semibold text-blue-700">Open tools</Link>
        </div>
      </section>
    </>
  );
}
