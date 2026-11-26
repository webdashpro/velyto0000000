import ToolCard from "@/components/ToolCard";
import { CATEGORIES, TOOLS } from "@/data/tools";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "All free tools",
  description: `${TOOLS.length} free browser tools: image, PDF, calculators, developer and text utilities. No sign-up.`,
  path: "/tools/",
});

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">All tools</h1>
      <p className="muted mt-2">{TOOLS.length} tools. They run in your browser, so your files stay on your device.</p>
      {CATEGORIES.map((c) => (
        <section key={c} className="mt-10">
          <h2 className="mb-4 text-xl font-bold">{c}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter((t) => t.category === c).map((t) => <ToolCard key={t.slug} tool={t} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
