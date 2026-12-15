const steps = [
  {
    num: "01",
    title: "Download the app",
    desc: "Install Premium Pips on supported devices, or use a verified web terminal when available. Downloading has no cost.",
    action: "Go to downloads →",
    href: "#download",
  },
  {
    num: "02",
    title: "Get a license/access key",
    desc: "Pay once in supported crypto. Supply trading account details where available; key activation follows payment verification.",
    action: "Buy license/access key →",
    href: "#pricing",
  },
  {
    num: "03",
    title: "Sign in",
    desc: "Enter your broker, platform, account number, server and license/access key. Your trading password is never required or stored.",
    action: "Sign-in guide →",
    href: "/sign-in-guide",
  },
  {
    num: "04",
    title: "Configure and start",
    desc: "Set base lot size, take-profit distance, stop-loss, and max setups. Hit Save, flip the engine on. Watch every position live.",
    action: "Settings overview →",
    href: "/settings-overview",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-16 max-w-2xl">
          <span className="section-kicker">Get Started</span>
          <h2 aria-label="Live on your account in four moves." className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Live on your account<br />in four moves.</h2>
          <p className="mt-4 text-[var(--text-muted)]">Free to download. One payment activates live execution after verification, with no recurring fees for the lifetime license.</p>
        </div>
        <div>
          {steps.map((step) => (
            <article key={step.num} className="group grid gap-4 border-t border-[var(--border)] py-8 sm:grid-cols-[3.5rem_1fr_2rem] sm:gap-8">
              <span aria-hidden="true" className="font-mono text-3xl font-black text-[var(--accent)]">{step.num}</span>
              <div className="flex-1">
                <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
                <p className="mb-4 max-w-xl text-sm leading-relaxed text-[var(--text-muted)]">{step.desc}</p>
                <a href={step.href} className="accent-text text-sm underline underline-offset-4">{step.action}</a>
              </div>
              <span aria-hidden="true" className="hidden h-8 w-8 rounded-full border border-[var(--border)] text-center text-sm text-[var(--text-hint)] sm:block">→</span>
            </article>
          ))}
          <div className="border-t border-[var(--border)]" />
        </div>
      </div>
    </section>
  );
}
