import type { ReactNode } from "react";

export default function Prose({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{title}</h1>
      {intro && <p className="muted mt-2">{intro}</p>}
      <div className="prose-lite mt-8">{children}</div>
    </div>
  );
}
