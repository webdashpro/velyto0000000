import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuide, GUIDES } from "@/data/guides";
import { getTool } from "@/data/tools";
import { buildMeta } from "@/lib/seo";
import { LAST_UPDATED_LABEL } from "@/lib/site";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  return buildMeta({ title: g.title, description: g.description, path: `/guides/${g.slug}/` });
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const tools = guide.tools.map((s) => getTool(s)).filter((t) => !!t);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="muted mb-4 text-sm">
        <Link href="/guides/" className="hover:underline">Guides</Link> / {guide.title}
      </nav>
      <h1 className="text-3xl font-bold">{guide.title}</h1>
      <p className="muted mt-2">{guide.description}</p>
      <div className="prose-lite mt-8">
        {guide.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p?.map((p) => <p key={p}>{p}</p>)}
            {s.table && (
              <div className="overflow-x-auto">
                <table>
                  <thead><tr>{s.table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>{s.table.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            )}
            {s.list && <ul>{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            {s.after?.map((p) => <p key={p}>{p}</p>)}
          </section>
        ))}
      </div>
      <aside className="card mt-10">
        <h2 className="mb-3 font-semibold">Tools used in this guide</h2>
        <ul className="space-y-2 text-sm">
          {tools.map((t) => (
            <li key={t!.slug}><Link className="text-blue-600 hover:underline dark:text-blue-400" href={`/tools/${t!.slug}/`}>{t!.icon} {t!.name}</Link> — <span className="muted">{t!.description}</span></li>
          ))}
        </ul>
      </aside>
      <p className="muted mt-8 text-xs">Last updated {LAST_UPDATED_LABEL}</p>
    </article>
  );
}
