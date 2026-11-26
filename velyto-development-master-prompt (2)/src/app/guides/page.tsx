import Link from "next/link";
import { GUIDES } from "@/data/guides";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Guides",
  description: "Short, practical guides on images, PDFs, exam photos, GST and loans.",
  path: "/guides/",
});

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">Guides</h1>
      <p className="muted mt-2">Short and practical. Each guide links to the tool that does the job.</p>
      <div className="mt-8 grid gap-4">
        {GUIDES.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}/`} className="card block hover:border-blue-400 dark:hover:border-blue-500">
            <h2 className="text-lg font-semibold">{g.title}</h2>
            <p className="muted mt-1 text-sm">{g.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
