import type { Metadata } from "next";
import { absolute, SITE_NAME } from "./site";

export function buildMeta(opts: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = absolute(opts.path);
  const title = opts.path === "/" ? opts.title : `${opts.title} | ${SITE_NAME}`;
  return {
    title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: opts.description,
      url,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: { card: "summary", title, description: opts.description },
  };
}
