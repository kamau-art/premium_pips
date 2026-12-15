"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const links = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Strategy", href: "#strategy" },
  { label: "Pricing", href: "#pricing" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() ?? "/";
  const sectionHref = (hash: string) => pathname === "/" ? hash : `/${hash}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      aria-label="Primary"
      className={`sticky top-0 z-50 w-full border-b border-[var(--border)] transition-colors ${
        scrolled ? "bg-[var(--surface-base)]/95 backdrop-blur-xl" : "bg-[var(--surface-base)]"
      }`}
    >
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="Premium Pips home">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--accent)] font-serif text-sm font-bold text-[var(--accent)]">
            PP
          </span>
          <span className="brand-name text-sm tracking-tight">Premium Pips</span>
        </Link>

        <div className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {links.map((link) => (
            <a key={link.href} href={sectionHref(link.href)} className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <a href={sectionHref("#download")} className="text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-3 py-2">Free Download</a>
          <Link href="/checkout" className="btn-accent rounded-lg px-5 py-2 text-xs">Get License/Access Key</Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-lg border border-[var(--border)] p-2"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span aria-hidden="true">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-[var(--border)] bg-[var(--surface-overlay)] px-4 py-5 lg:hidden">
          <div className="space-y-1">
            {links.map((link) => (
              <a key={link.href} href={sectionHref(link.href)} onClick={() => setOpen(false)} className="flex items-center border-b border-[var(--border)] py-3 text-sm">
                {link.label}
              </a>
            ))}
            <a href={sectionHref("#download")} onClick={() => setOpen(false)} className="flex items-center border-b border-[var(--border)] py-3 text-sm">Free Download</a>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn-accent mt-4 w-full rounded-lg justify-center py-4">Get License/Access Key</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
