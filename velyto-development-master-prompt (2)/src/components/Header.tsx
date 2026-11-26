"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { TOOLS } from "@/data/tools";

const NAV = [
  { href: "/tools/", label: "Tools" },
  { href: "/media/", label: "Media" },
  { href: "/shop/", label: "Shop" },
  { href: "/study/", label: "Study" },
  { href: "/business/", label: "Business" },
  { href: "/guides/", label: "Guides" },
];

const PAGES = [
  { href: "/tools/", label: "All tools", hint: "Page" },
  { href: "/media/", label: "Velyto Media", hint: "Page" },
  { href: "/shop/", label: "Velyto Shop — catalogue builder", hint: "Page" },
  { href: "/study/", label: "Velyto Study", hint: "Page" },
  { href: "/business/", label: "Velyto Business — invoices", hint: "Page" },
  { href: "/guides/", label: "Guides", hint: "Page" },
  { href: "/about/", label: "About", hint: "Page" },
  { href: "/contact/", label: "Contact", hint: "Page" },
];

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items = useMemo(() => {
    const all = [
      ...TOOLS.map((t) => ({ href: `/tools/${t.slug}/`, label: `${t.icon} ${t.name}`, hint: t.category, text: `${t.name} ${t.description} ${t.slug}` })),
      ...PAGES.map((p) => ({ ...p, text: p.label })),
    ];
    const s = q.trim().toLowerCase();
    if (!s) return all.slice(0, 8);
    return all.filter((i) => i.text.toLowerCase().includes(s)).slice(0, 10);
  }, [q]);

  useEffect(() => {
    input.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  function go(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-[12vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Search" className="card w-full max-w-lg !p-0 shadow-xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          // focus trap: the search box is the only focusable control
          if (e.key === "Tab") {
            e.preventDefault();
            input.current?.focus();
          }
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setIdx((i) => Math.min(i + 1, items.length - 1));
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            setIdx((i) => Math.max(i - 1, 0));
          }
          if (e.key === "Enter" && items[idx]) go(items[idx].href);
        }}>
        <input ref={input} className="input !rounded-b-none !border-0 !border-b !py-3" placeholder="Search tools and pages…" value={q}
          onChange={(e) => { setQ(e.target.value); setIdx(0); }} aria-label="Search tools and pages" role="combobox" aria-expanded="true" aria-controls="palette-list" />
        <ul id="palette-list" role="listbox" className="max-h-80 overflow-auto p-2">
          {items.map((i, n) => (
            <li key={i.href} role="option" aria-selected={n === idx}>
              <button type="button" tabIndex={-1} onMouseEnter={() => setIdx(n)} onClick={() => go(i.href)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${n === idx ? "bg-blue-50 dark:bg-blue-950" : ""}`}>
                <span>{i.label}</span>
                <span className="muted text-xs">{i.hint}</span>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="muted p-3 text-sm">No results.</li>}
        </ul>
      </div>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  function toggleTheme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("velyto-theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }

  const action = "btn !h-9 !min-h-9 !w-9 !p-0";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-[#0b1220]/90">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-blue-600 dark:text-blue-400">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-blue-600 text-sm text-white">V</span>
          Velyto
        </Link>
        <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" className="btn !hidden !h-9 !min-h-9 sm:!inline-flex" onClick={() => setSearch(true)} aria-label="Search (Ctrl+K)">
            Search <kbd className="muted rounded border border-slate-300 px-1 text-xs dark:border-slate-600">Ctrl K</kbd>
          </button>
          <button type="button" className={`${action} sm:!hidden`} onClick={() => setSearch(true)} aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
          <button type="button" className={action} onClick={toggleTheme} aria-label="Toggle dark mode">
            <svg className="hidden dark:block" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            <svg className="block dark:hidden" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          </button>
          <button type="button" className={`${action} md:!hidden`} aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-slate-200 p-2 md:hidden dark:border-slate-800">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-md px-3 py-3 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
      {search && <Palette onClose={() => setSearch(false)} />}
    </header>
  );
}
