export const SITE_NAME = "Velyto";
export const SITE_URL = "https://velyto.netlify.app";
export const LAST_UPDATED = "2026-11-22";
export const LAST_UPDATED_LABEL = "22 Nov 2026";

export function absolute(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  const withSlash = p.endsWith("/") ? p : `${p}/`;
  return `${SITE_URL}${withSlash}`;
}

export const PRIVACY_NOTE =
  "This tool runs in your browser. Your files and text are not uploaded to any server.";
