const features = [
  { title: "Reversal Detection", desc: "Watches selected instruments for short pull-backs and turns when enabled; verify instruments, thresholds, and timing in your environment." },
  { title: "Trades Every Few Seconds", desc: "Review cooldown, setup, and exposure controls; actual cadence depends on market, broker, settings, and app behavior." },
  { title: "Defined Risk on Every Order", desc: "Review TP/SL settings; availability and execution depend on broker and market. Confirm what stopping the engine closes." },
  { title: "AI-Driven Engine", desc: "Confirm any AI or reversal-scoring features, inputs, and limits in the app; no accuracy or profitability claim is made." },
  { title: "Full Trade History", desc: "Review available order history; confirm timestamps, PnL, reason codes, filters, and CSV export in the app." },
  { title: "Multi-Platform Support", desc: "MT4, MT5, and cTrader support; confirm simultaneous use, account binding, and licensing details." },
] as const;

export function Features() {
  return (
    <section id="features" className="bg-[var(--surface-raised)] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 max-w-2xl">
          <span className="section-kicker">Why choose us</span>
          <h2 aria-label="Built for the gaps between candlesticks." className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Built for the gaps<br />between candlesticks.</h2>
          <p className="mt-4 text-lg text-[var(--text-muted)]">Premium Pips is intended for short-lived reversal scalping. Confirm instruments, detection thresholds, execution, risk controls, and results in your own testing before live use.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="panel p-6 transition-colors hover:border-[var(--accent)]">
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-subtle)] font-mono text-xs font-bold text-[var(--accent)]">PP</span>
              <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">{feature.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
