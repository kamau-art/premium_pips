"use client";

import { useEffect, useState } from "react";
import { checkoutOptions } from "@/lib/checkout-options";
import { LICENSE_PRICE_GBP } from "@/lib/checkout-pricing";

const features = [
  "3 trading accounts — one per platform",
  "MT4 · MT5 · cTrader",
  "Advanced reversal scoring where supported",
  "Multi-instrument scanning",
  "Full trade history export",
  "Priority Telegram support",
] as const;

export function Pricing() {
  const [price, setPrice] = useState(LICENSE_PRICE_GBP);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings: { price?: number } | null) => { if (!cancelled && Number.isFinite(settings?.price)) setPrice(settings!.price!); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="pricing" className="bg-[var(--surface-raised)] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl text-center">
        <span className="section-kicker">Pricing</span>
        <h2 className="mt-3 font-serif text-4xl sm:text-5xl">One price. No clock ticking.</h2>
        <p className="mx-auto mt-4 max-w-xl text-[var(--text-muted)]">No monthly charges. Your license is permanent and tied to the trading account IDs you provide. Pay with supported crypto.</p>

        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-[var(--accent)] bg-[var(--surface-base)] p-7 text-left shadow-panel">
          <div className="mb-6">
            <h3 className="mb-1 text-lg font-bold">Pro</h3>
            <p className="mb-4 text-sm text-[var(--text-hint)]">The full engine for serious scalpers.</p>
            <div className="flex items-baseline gap-2"><span className="font-serif text-4xl text-[var(--accent)]">£{price}</span><span className="font-mono text-sm text-[var(--text-hint)]">one-time</span></div>
          </div>
          <ul className="mb-8 flex-1 space-y-3">
            {features.map((feature) => <li key={feature} className="flex items-start gap-3 text-sm text-[var(--text-muted)]"><span className="text-[var(--accent)]">+</span>{feature}</li>)}
          </ul>
          <a href="/checkout" className="btn-accent rounded-xl justify-center py-4">Get License/Access Key</a>
        </div>
        <p className="mt-8 text-xs text-[var(--text-hint)]">
          Crypto payments only · License bound to account ID · No room for errors · Exact payment only · No refunds · Supported networks are shown at checkout
        </p>
        <p className="sr-only">{checkoutOptions.map((option) => `${option.coin} ${option.network}`).join(", ")}</p>
      </div>
    </section>
  );
}
