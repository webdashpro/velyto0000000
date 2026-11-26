import type { MetadataRoute } from "next";
import { GUIDES } from "@/data/guides";
import { TOOLS } from "@/data/tools";
import { absolute } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/tools/", "/media/", "/shop/", "/study/", "/business/", "/guides/", "/about/", "/pricing/", "/privacy/", "/terms/", "/contact/", "/changelog/", "/hi/"];
  const paths = [...pages, ...TOOLS.map((t) => `/tools/${t.slug}/`), ...GUIDES.map((g) => `/guides/${g.slug}/`)];
  return paths.map((p) => ({ url: absolute(p), lastModified: new Date("2026-11-22") }));
}
