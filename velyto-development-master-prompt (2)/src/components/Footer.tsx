import Link from "next/link";

const COLS: { title: string; links: [string, string][] }[] = [
  {
    title: "Products",
    links: [
      ["Tools", "/tools/"],
      ["Media", "/media/"],
      ["Shop", "/shop/"],
      ["Study", "/study/"],
      ["Business", "/business/"],
    ],
  },
  {
    title: "Popular tools",
    links: [
      ["Image Compressor", "/tools/image-compressor/"],
      ["Image to PDF", "/tools/image-to-pdf/"],
      ["Merge PDF", "/tools/merge-pdf/"],
      ["Exam Photo Resizer", "/tools/exam-photo-resizer/"],
      ["GST Calculator", "/tools/gst-calculator/"],
    ],
  },
  {
    title: "Learn",
    links: [
      ["Guides", "/guides/"],
      ["Changelog", "/changelog/"],
      ["हिंदी (pilot)", "/hi/"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About", "/about/"],
      ["Pricing", "/pricing/"],
      ["Contact", "/contact/"],
      ["Privacy", "/privacy/"],
      ["Terms", "/terms/"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        {COLS.map((c) => (
          <div key={c.title}>
            <h3 className="mb-3 text-sm font-semibold">{c.title}</h3>
            <ul className="space-y-2 text-sm">
              {c.links.map(([l, h]) => (
                <li key={h}><Link href={h} className="muted hover:text-blue-600 dark:hover:text-blue-400">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="muted border-t border-slate-200 py-4 text-center text-xs dark:border-slate-800">
        © Velyto. Free to use. No ads. No account.
      </div>
    </footer>
  );
}
