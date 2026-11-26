import Link from "next/link";
import { notFound } from "next/navigation";
import ToolCard from "@/components/ToolCard";
import ToolRunner from "@/components/ToolRunner";
import { getTool, TOOLS } from "@/data/tools";
import { buildMeta } from "@/lib/seo";
import { LAST_UPDATED_LABEL, PRIVACY_NOTE } from "@/lib/site";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return buildMeta({ title: `${tool.name} — free online`, description: tool.description, path: `/tools/${tool.slug}/` });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();
  const related = TOOLS.filter((t) => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);
  const noUpload = !["text-to-speech"].includes(tool.slug);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="muted mb-4 text-sm">
        <Link href="/tools/" className="hover:underline">Tools</Link> / {tool.name}
      </nav>
      <h1 className="text-3xl font-bold">{tool.name}</h1>
      <p className="muted mt-2">{tool.description}</p>

      <section className="card mt-6" aria-label={tool.name}>
        <ToolRunner slug={tool.slug} />
      </section>
      {noUpload && <p className="muted mt-2 text-xs">{PRIVACY_NOTE}</p>}

      <div className="prose-lite mt-10">
        <h2>How to use</h2>
        <ol>{tool.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <h2>Good to know</h2>
        <ul>{tool.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Related tools</h2>
          <div className="grid gap-4 sm:grid-cols-3">{related.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
        </section>
      )}
      <p className="muted mt-10 text-xs">Last updated {LAST_UPDATED_LABEL}</p>
    </div>
  );
}
