import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Sign-in guide", description: "Sign in your broker account in seven steps." };

const steps = [
  "Choose your Broker. The list has a search box. If yours is missing, ask the admin to add the account on the site.",
  "Choose your Platform, for example MetaTrader 5.",
  "Under Where the bot is running, pick Windows, Android, iOS or macOS. Windows and macOS open a short install guide.",
  "Type the Broker Account ID. It takes digits only.",
  "Choose the Broker Server Name, or type it in the search box if it isn't listed.",
  "Type the Licence/Access code. It is hidden, and the eye icon shows or hides it.",
  "Press Sign in. The button stays at the bottom of the screen.",
] as const;

export default function SignInGuidePage() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/#how-it-works" className="text-sm text-[var(--accent)]">← Back</Link>
        <span className="section-kicker mt-8">Sign-in guide</span>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Sign in your broker account in seven steps.</h1>
        <ol className="mt-10 space-y-0">
          {steps.map((step, index) => (
            <li key={step} className="border-t border-[var(--border)] py-6">
              <span className="mr-5 font-mono text-sm font-bold text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
