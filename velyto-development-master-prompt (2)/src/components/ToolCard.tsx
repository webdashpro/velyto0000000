import Link from "next/link";
import type { Tool } from "@/data/tools";

export default function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Link href={`/tools/${tool.slug}/`} className="card block transition hover:border-blue-400 dark:hover:border-blue-500">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-lg dark:bg-blue-950" aria-hidden="true">{tool.icon}</span>
        <h3 className="font-semibold">{tool.name}</h3>
      </div>
      <p className="muted text-sm">{tool.description}</p>
    </Link>
  );
}
