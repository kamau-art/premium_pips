export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <span className="section-kicker">Live Engine · MT4 · MT5 · cTrader · running 24/5</span>
          <h1 aria-label="Micro-reversals, fully automated." className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Micro-reversals,<br />fully automated.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--text-muted)]">
            Premium Pips is built for short-lived reversal scalping. Review supported instruments, lot size, pip distance, exposure caps, TP/SL, cooldown, and broker requirements before enabling live trading.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#download" className="btn-accent rounded-xl px-6 py-4 text-center">Download App</a>
            <a href="/checkout" className="btn-ghost rounded-xl px-6 py-4 text-center">Get License/Access Key</a>
          </div>
        </div>
        <dl className="border-t border-[var(--border-strong)]">
          {[
            ["Avg Trade Duration", "4–12s"],
            ["Supported Platforms", "MT4 · MT5 · cTrader"],
            ["Risk Control", "Per-Order SL/TP"],
            ["Operation", "24/5 Automated"],
          ].map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-6 border-b border-[var(--border)] py-5">
              <dt className="text-sm text-[var(--text-muted)]">{label}</dt>
              <dd className="text-right font-mono text-xs font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
