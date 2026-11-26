import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/site";

const gsc = process.env.NEXT_PUBLIC_GSC_VERIFICATION;
const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Velyto — free browser tools, no sign-up", template: "%s" },
  description:
    "Velyto is a free set of 34 browser tools for images, PDFs, calculators, developers and students. Files stay on your device.",
  alternates: { canonical: `${SITE_URL}/` },
  verification: gsc ? { google: gsc } : undefined,
  openGraph: { siteName: "Velyto", type: "website", url: `${SITE_URL}/` },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

const themeScript = `try{var t=localStorage.getItem('velyto-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:p-2 focus:text-slate-900">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        {plausible ? (
          <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
