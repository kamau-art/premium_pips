const steps = [
  { n: 1, title: "Turn spotted", desc: "A micro pull-back meets the detection threshold." },
  { n: 2, title: "Order placed", desc: "Entry fires in milliseconds with TP and SL set." },
  { n: 3, title: "Target reached", desc: "Position closes the instant TP or SL is hit." },
  { n: 4, title: "Rest and repeat", desc: "Cooldown timer runs, then the engine scans again." },
] as const;

export function EngineLogic() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface-overlay)] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 max-w-2xl">
          <span className="section-kicker">Engine Logic</span>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">The shape of one scalp.</h2>
          <p className="mt-4 text-[var(--text-muted)]">An illustrative simplified cycle, not a promise of results. Confirm exact order, protection, exit, and cooldown behavior in the app.</p>
        </div>

        <figure className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-6">
          <figcaption className="mb-4 text-sm font-semibold">Scalp Illustration</figcaption>
          <svg viewBox="0 0 700 220" className="h-48 w-full sm:h-64" role="img" aria-labelledby="scalp-title scalp-desc">
            <title id="scalp-title">Illustration of one scalp</title>
            <desc id="scalp-desc">Price reverses at point 1, entry at point 2, take profit at +12 pips at point 3, then cooldown at point 4. A stop loss of -12 pips sits below entry. Illustrative only, not a performance claim.</desc>
            {[40, 80, 120, 160, 200].map((y) => <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="var(--border)" strokeWidth="1" />)}
            <line x1="200" y1="185" x2="580" y2="185" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="6,4" />
            <text x="585" y="189" fill="#ef4444" fontSize="10" fontFamily="monospace">SL −12 pips</text>
            <line x1="260" y1="135" x2="580" y2="135" stroke="var(--text-hint)" strokeWidth="1" strokeDasharray="4,4" />
            <text x="585" y="139" fill="var(--text-hint)" fontSize="10" fontFamily="monospace">Entry</text>
            <line x1="260" y1="80" x2="580" y2="80" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="6,4" />
            <text x="585" y="84" fill="#22c55e" fontSize="10" fontFamily="monospace">TP +12 pips</text>
            <polyline points="20,60 60,80 100,100 130,120 160,145 200,170 230,160 260,135 300,110 340,90 380,75 420,80" fill="none" stroke="var(--text-primary)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            <polyline points="420,80 460,90 500,85 540,95" fill="none" stroke="var(--text-hint)" strokeWidth="2" strokeDasharray="5,4" strokeLinecap="round" />
            <rect x="440" y="40" width="100" height="30" rx="6" fill="var(--surface-overlay)" stroke="var(--border-strong)" />
            <text x="490" y="59" fill="var(--text-hint)" fontSize="11" textAnchor="middle" fontFamily="sans-serif">Cooldown</text>
            <circle cx="200" cy="170" r="6" fill="none" stroke="var(--text-primary)" strokeWidth="2" /><text x="200" y="208" fill="var(--text-muted)" fontSize="11" textAnchor="middle">1</text>
            <circle cx="260" cy="135" r="6" fill="var(--accent)" /><text x="260" y="155" fill="var(--text-muted)" fontSize="11" textAnchor="middle">2</text>
            <circle cx="420" cy="80" r="6" fill="#22c55e" /><text x="420" y="68" fill="var(--text-muted)" fontSize="11" textAnchor="middle">3</text>
            <circle cx="490" cy="40" r="6" fill="var(--surface-overlay)" stroke="var(--text-hint)" strokeWidth="2" /><text x="490" y="28" fill="var(--text-muted)" fontSize="11" textAnchor="middle">4</text>
          </svg>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
            <span>Take profit +12 pips</span><span>Entry</span><span>Stop loss −12 pips</span>
          </div>
        </figure>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {steps.map((step) => (
            <article key={step.n} className="panel p-4">
              <span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--accent-subtle)] text-xs font-bold text-[var(--accent)]">{step.n}</span>
              <p className="mb-1 text-sm font-semibold">{step.title}</p>
              <p className="text-xs leading-relaxed text-[var(--text-hint)]">{step.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
