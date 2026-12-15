import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms and privacy", description: "Premium Pips license, payment, risk, privacy, and refund terms drafted for legal review." };

export default function TermsPage() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/checkout" className="text-sm text-[var(--accent)]">← Back to checkout</Link>
        <span className="section-kicker mt-8">Terms and privacy</span>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">Terms, privacy, refunds, risk.</h1>
        <p className="mt-5 rounded-xl border border-[var(--accent)] bg-[var(--accent-subtle)] p-4 text-sm"><strong>Draft for professional legal review.</strong> No jurisdiction-specific approval is claimed.</p>

        <section id="terms" className="scroll-mt-24 border-t border-[var(--border-strong)] py-12">
          <h2 className="font-serif text-3xl">Terms of use</h2>
          <div className="mt-5 space-y-5 leading-relaxed text-[var(--text-muted)]">
            <p>You are buying a lifetime license/access key for Premium Pips. The key activates software on trading accounts you name or provide for activation. There are no renewal fees.</p>
            <p><strong>Accounts:</strong> One per MT4, one per MT5, and one per cTrader trading account per license; maximum three total. Additional per-platform accounts are not included. No transfer is promised.</p>
            <p><strong>Delivery:</strong> Your key is sent to the email address or Telegram contact you give at checkout after authorized payment verification. No specific delivery timeframe is promised. Activation may require contacting admin.</p>
            <p>Premium Pips is trading software. It is not investment advice, a managed account or a promise of returns. Trading leveraged products carries a high risk of loss. You are responsible for your settings, your broker and your account.</p>
            <p><strong>Payment:</strong> Crypto payments cannot be reversed. Before you send a payment, check the coin, network, destination and exact amount.</p>
            <p><strong>No room for errors; only exact, correct payments are accepted.</strong> Wrong coin, wrong network, wrong destination, incorrect amount, underpayment, overpayment, expired order, duplicate transaction, unmatched transaction, invalid transaction ID, or any other mistake is rejected.</p>
            <p><strong>No refunds.</strong> No refunds are provided. No corrections or recovery are promised for incorrect transfers.</p>
            <p>Premium Pips is software, not investment advice. Trading carries a high risk of loss. Crypto transfers cannot be reversed, so check the coin, network and amount before you send.</p>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-24 border-t border-[var(--border)] py-12">
          <h2 className="font-serif text-3xl">Privacy</h2>
          <div className="mt-5 space-y-5 leading-relaxed text-[var(--text-muted)]">
            <p>Your order record stores your email address or Telegram contact, order details, payment reference, optional trading account details, order reference, and key-delivery records. License keys are hashed where stored. We use these to deliver your key and to support your license.</p>
            <p>We minimize collected data, retain order records for accounting, and delete them on request where the law allows. Payment records may be retained where accounting or legal rules require.</p>
            <p>No analytics are added by this application. No cookies for tracking or IP-address collection are implemented; any infrastructure or provider logs are outside this application’s control.</p>
            <p>We will never ask for your private keys, seed phrases or trading password. We do not collect or store trading passwords, private keys, seed phrases, or investment-password data. Anyone who asks is not us.</p>
            <p>Final retention periods, international transfers, controller details, contact channels, and any extra tracking need professional legal review.</p>
          </div>
        </section>

        <section className="border-t border-[var(--border)] py-12">
          <h2 className="font-serif text-3xl">Risk disclaimer</h2>
          <p className="mt-5 leading-relaxed text-[var(--text-muted)]">Trading carries significant risk of loss. Past results are not indicative of future performance. Nothing here constitutes financial advice.</p>
        </section>
      </div>
    </section>
  );
}
