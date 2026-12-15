"use client";

import { useEffect, useState } from "react";
import { formatTickerChange, formatTickerPrice, tickerSymbols } from "@/lib/ticker";

type TickerRow = { label: string; price: number | null; change: number | null };
const initialRows: TickerRow[] = tickerSymbols.map(({ label }) => ({ label, price: null, change: null }));

export function LiveTicker() {
  const [rows, setRows] = useState<TickerRow[]>(initialRows);
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const symbols = encodeURIComponent(JSON.stringify(tickerSymbols.map(({ symbol }) => symbol)));
        const response = await fetch(`https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${symbols}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = (await response.json()) as Array<{ symbol: string; lastPrice: string; priceChangePercent: string }>;
        const bySymbol = new Map(payload.map((item) => [item.symbol, item]));
        if (cancelled) return;
        setRows(
          tickerSymbols.map(({ label, symbol }) => {
            const item = bySymbol.get(symbol);
            return {
              label,
              price: item ? Number(item.lastPrice) : null,
              change: item ? Number(item.priceChangePercent) : null,
            };
          }),
        );
        setAvailable(true);
      } catch {
        if (!cancelled) setAvailable(false);
      }
    };

    refresh();
    const interval = setInterval(refresh, 5_000);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  const marqueeRows = [...rows, ...rows];
  return (
    <section aria-label="Live market prices" className="overflow-hidden border-b border-[var(--border)] bg-[var(--surface-raised)] py-2">
      <div className="ticker-wrap" tabIndex={0}>
        <div className="ticker-move" aria-hidden="true" style={{ animationDuration: "60s" }}>
          {marqueeRows.map((row, index) => {
            const positive = (row.change ?? 0) >= 0;
            return (
              <span key={`${row.label}-${index}`} className="mr-10 inline-flex items-center gap-2">
                <span className="font-mono text-xs text-[var(--text-hint)]">{row.label}</span>
                <span className="font-mono text-xs font-medium tabular">{formatTickerPrice(row.price)}</span>
                <span className="font-mono text-xs font-semibold tabular" style={{ color: row.change === null ? "var(--text-hint)" : positive ? "#22c55e" : "#ef4444" }}>{formatTickerChange(row.change)}</span>
                <span aria-hidden="true" className="select-none text-xs text-[var(--border-strong)]">·</span>
              </span>
            );
          })}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">{available ? "Live prices" : "Prices unavailable, retrying"}</span>
    </section>
  );
}
