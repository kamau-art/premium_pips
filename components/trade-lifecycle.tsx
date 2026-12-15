const phases = [
  { num: "01", title: "Scan", desc: "Review which instruments are scanned while the engine is on.", tag: "Markets" },
  { num: "02", title: "Detect", desc: "Review short-lived pull-back or reversal detection rules and thresholds.", tag: "Strategy" },
  { num: "03", title: "Enter", desc: "Review setup sizing, order count, base lot size, and broker constraints.", tag: "Base lot · Orders per setup" },
  { num: "04", title: "Protect", desc: "Review TP/SL placement, fixed or adjusted distances, and broker-supported protection.", tag: "TP distance · SL distance" },
  { num: "05", title: "Exit", desc: "Review TP/SL closing, partial-fill handling, and broker/market execution.", tag: "Auto-close" },
  { num: "06", title: "Cooldown", desc: "Review pause intervals before another setup scan.", tag: "Cooldown timer" },
] as const;

export function TradeLifecycle() {
  return (
    <section id="strategy" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 max-w-2xl">
          <span className="section-kicker">Trade Lifecycle</span>
          <h2 aria-label="What happens inside every single trade." className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">What happens inside<br />every single trade.</h2>
          <p className="mt-4 text-[var(--text-muted)]">A simplified six-phase view for review. Confirm exact sequencing, sizing, timing, exit, protection, cooldown, and partial-fill behavior in the app and your broker environment.</p>
        </div>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
          {phases.map((phase) => (
            <article key={phase.title} className="bg-[var(--surface-raised)] p-7 transition-colors hover:bg-[var(--surface-overlay)]">
              <span aria-hidden="true" className="mb-4 block font-mono text-xs text-[var(--accent)]">{phase.num}</span>
              <h3 className="mb-3 font-serif text-2xl font-black">{phase.title}</h3>
              <p className="mb-4 text-sm leading-relaxed text-[var(--text-muted)]">{phase.desc}</p>
              <span className="text-xs text-[var(--text-hint)]">{phase.tag}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
