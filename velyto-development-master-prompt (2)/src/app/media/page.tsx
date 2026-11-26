import ToolCard from "@/components/ToolCard";
import { getTool, MEDIA_SLUGS } from "@/data/tools";
import { buildMeta } from "@/lib/seo";

export const metadata = buildMeta({
  title: "Velyto Media",
  description: "Convert video to images, images to video, batch convert images and record audio in your browser.",
  path: "/media/",
});

export default function MediaPage() {
  const tools = MEDIA_SLUGS.map((s) => getTool(s)!).filter(Boolean);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Velyto Media</h1>
      <p className="muted mt-2 max-w-2xl">
        Four tools for photos, video and sound. Everything is processed by your browser, so large files are never uploaded.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {tools.map((t) => <ToolCard key={t.slug} tool={t} />)}
      </div>
      <div className="prose-lite mt-10">
        <h2>Limits to know</h2>
        <ul>
          <li>Speed depends on your device. Long or high-resolution video can be slow on older phones.</li>
          <li>Only formats your browser can open will work. HEIC photos are not supported by most browsers.</li>
          <li>Image to Video records in real time and needs the tab to stay open.</li>
        </ul>
      </div>
    </div>
  );
}
