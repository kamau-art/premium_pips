import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Settings overview", description: "How to configure the bot on the Bot page." };

const fields = [
  "Base balance",
  "Lot size per position",
  "Positions per setup",
  "Max open setups",
  "Ticket cap (typing it sets Max open setups)",
  "Take profit and Stop loss in pips",
  "Take profit ladder, for example 1,2,3",
  "Confirm move before entry",
  "Cooldown",
  "Rest after every N setups",
] as const;

export default function SettingsOverviewPage() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/#how-it-works" className="text-sm text-[var(--accent)]">← Back</Link>
        <span className="section-kicker mt-8">Settings overview</span>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">How to configure the bot on the Bot page.</h1>

        <section className="mt-10 border-t border-[var(--border)] pt-8">
          <h2 className="font-serif text-2xl">Bot controls</h2>
          <p className="mt-4">On, pause, off and restart: the buttons at the top of the Bot page.</p>
        </section>

        <section className="mt-10 border-t border-[var(--border)] pt-8">
          <h2 className="font-serif text-2xl">Sizing, timeline and levels</h2>
          <p className="mt-4">Tap a field and type to change it.</p>
          <ul className="mt-4 space-y-3">
            {fields.map((field) => <li key={field} className="border-b border-[var(--border)] pb-3">{field}</li>)}
          </ul>
          <p className="mt-5">
            Changed fields enable Save Configuration. Discard puts the old values back. The bot uses the new values straight away.
          </p>
        </section>

        <section className="mt-10 border-t border-[var(--border)] pt-8">
          <h2 className="font-serif text-2xl">Symbols</h2>
          <p className="mt-4">
            Touch a pair to choose it or drop it, then press Save Configuration. At least one pair stays chosen. The bot takes setups on the chosen pairs in turn.
          </p>
        </section>
      </div>
    </section>
  );
}
