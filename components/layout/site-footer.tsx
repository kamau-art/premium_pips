"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site-config";

const productLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Strategy", href: "#strategy" },
  { label: "Downloads", href: "#download" },
  { label: "Pricing", href: "#pricing" },
] as const;

const legalLinks = [
  { label: "Risk Disclaimer", href: "/terms#terms" },
  { label: "Terms of Use", href: "/terms#terms" },
  { label: "Privacy Policy", href: "/terms#privacy" },
  { label: "Refund Policy", href: "/terms#terms" },
] as const;

export function SiteFooter() {
  const [telegramUrl, setTelegramUrl] = useState(siteConfig.telegramUrl);
  const pathname = usePathname() ?? "/";
  const sectionHref = (hash: string) => pathname === "/" ? hash : `/${hash}`;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings: { telegramUrl?: string } | null) => { if (!cancelled && settings?.telegramUrl) setTelegramUrl(settings.telegramUrl); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-raised)] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--accent)] font-serif text-sm font-bold text-[var(--accent)]">PP</span>
              <span className="brand-name text-sm">Premium Pips</span>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-[var(--text-hint)]">
              Redesigned automated scalping tools for MT4, MT5 and cTrader. Every order should enter with defined take-profit and stop-loss settings where supported.
            </p>
            {telegramUrl ? (
              <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost rounded-lg px-4 py-2 text-xs">Telegram support</a>
            ) : (
              <p className="text-xs text-[var(--text-hint)]">Telegram support link pending</p>
            )}
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Product</h4>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.label}><a href={link.href.startsWith("#") ? sectionHref(link.href) : link.href} className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)]">{link.label}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Platforms</h4>
            <ul className="space-y-3">
              {["MetaTrader 4", "MetaTrader 5", "cTrader", "Web Terminal", "Mobile App"].map((platform) => (
                <li key={platform} className="text-sm text-[var(--text-muted)]">{platform}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Legal</h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.label}><Link href={link.href} className="text-sm text-[var(--text-muted)] hover:text-[var(--accent)]">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 sm:flex-row">
          <p className="font-mono text-xs text-[var(--text-hint)]">© 2026 Premium Pips. All rights reserved.</p>
          <p className="max-w-md text-center text-xs text-[var(--text-hint)] sm:text-right">
            Trading carries significant risk of loss. Past results are not indicative of future performance. Nothing here constitutes financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
