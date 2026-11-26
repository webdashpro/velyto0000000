import type { NextConfig } from "next";

// Note: the platform preview needs a running server for /api/health, so we do
// not set `output: "export"` here. The site itself has no server logic, no
// database use and no accounts: every tool runs in the browser.
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
