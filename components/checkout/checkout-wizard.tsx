"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PaymentQr } from "@/components/checkout/payment-qr";
import { calculateUsdTotal, formatPaymentAmount, formatRateLine, LICENSE_PRICE_GBP } from "@/lib/checkout-pricing";
import { checkoutOptions } from "@/lib/checkout-options";
import { isPlausibleTxid } from "@/lib/checkout-schema";
import {
  CHECKOUT_SESSION_KEY,
  CHECKOUT_STEPS,
  createCheckoutSession,
  restoreCheckoutSession,
  serializeCheckoutSession,
  TRADING_PLATFORMS,
  type CheckoutSession,
  type CheckoutStep,
  type TradingPlatform,
} from "@/lib/checkout-session";

type CheckoutOption = { coin: string; network: string };
type PaymentAddressResponse = {
  address: string;
  amountText?: string;
  amount?: string;
  amountUsd?: number;
  orderRef?: string;
  ref?: string;
  paymentReference?: string;
  usdPerGbp?: number;
  paymentUri?: string | null;
  memo?: string | null;
  expiresAt?: number;
  paymentExpiresAt?: number;
};

const COIN_NAMES: Record<string, string> = { btc: "Bitcoin", eth: "Ethereum", usdt: "Tether", usdc: "USD Coin", bnb: "BNB", sol: "Solana", xrp: "XRP", trx: "TRON", ltc: "Litecoin" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function coinName(coin: string): string {
  const key = coin.toLowerCase();
  return Object.prototype.hasOwnProperty.call(COIN_NAMES, key) && typeof COIN_NAMES[key] === "string" ? COIN_NAMES[key] : coin;
}
function coinTicker(coin: string): string { return coin.toUpperCase(); }
function isStablecoin(coin: string): boolean { return coin.toLowerCase() === "usdt" || coin.toLowerCase() === "usdc"; }
function remaining(milliseconds: number): string {
  const total = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(total / 60);
  return `${String(minutes).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
function contactValid(session: CheckoutSession): boolean {
  if (!session.contact.trim()) return false;
  return session.delivery === "email" ? EMAIL_PATTERN.test(session.contact.trim()) : session.contact.trim().length > 0;
}

export function CheckoutWizard() {
  const [session, setSession] = useState<CheckoutSession>(() => createCheckoutSession(0));
  const [ready, setReady] = useState(false);
  const [price, setPrice] = useState(LICENSE_PRICE_GBP);
  const [holdMinutes, setHoldMinutes] = useState(45);
  const [options, setOptions] = useState<CheckoutOption[]>([...checkoutOptions]);
  const [rateFailed, setRateFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [addressError, setAddressError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentUri, setPaymentUri] = useState("");
  const [memo, setMemo] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [now, setNow] = useState(0);

  const updateSession = useCallback((patch: Partial<CheckoutSession>) => setSession((current) => ({ ...current, ...patch })), []);
  const clearPayment = useCallback(() => {
    updateSession({ address: null, amount: null, amountUsd: null, paymentReference: null, paymentExpiresAt: null, paymentOrderRef: null, orderRef: null, txid: "" });
    setPaymentUri(""); setMemo(""); setAddressError(""); setOrderError(""); setCopied(false);
  }, [updateSession]);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      let runtimeHold = 45;
      try {
        const response = await fetch("/api/settings", { cache: "no-store" });
        if (response.ok) {
          const settings = (await response.json()) as { price?: number; holdMinutes?: number };
          if (Number.isFinite(settings.price) && (settings.price ?? 0) > 0) setPrice(settings.price!);
          if (Number.isInteger(settings.holdMinutes) && (settings.holdMinutes ?? 0) > 0) { runtimeHold = settings.holdMinutes!; setHoldMinutes(runtimeHold); }
        }
      } catch {}
      if (cancelled) return;
      const restored = restoreCheckoutSession(localStorage.getItem(CHECKOUT_SESSION_KEY));
      setSession(restored ?? createCheckoutSession(Date.now(), runtimeHold));
      setReady(true);
    }
    boot();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout/options", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((payload: { options?: CheckoutOption[] }) => { if (!cancelled) setOptions(payload.options ?? []); })
      .catch(() => { if (!cancelled) setOptions([]); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!ready || session.usdPerGbp !== null) return;
    let cancelled = false;
    async function loadRate() {
      try {
        const response = await fetch("/api/checkout/rate", { cache: "no-store" });
        if (!response.ok) throw new Error();
        const payload = (await response.json()) as { usdPerGbp?: number };
        const usdPerGbp = payload.usdPerGbp;
        if (typeof usdPerGbp !== "number" || !Number.isFinite(usdPerGbp) || usdPerGbp <= 0) throw new Error();
        if (!cancelled) { setRateFailed(false); setSession((current) => ({ ...current, usdPerGbp })); }
      } catch { if (!cancelled) setRateFailed(true); }
    }
    void loadRate();
    return () => { cancelled = true; };
  }, [ready, session.usdPerGbp]);

  useEffect(() => { if (ready) localStorage.setItem(CHECKOUT_SESSION_KEY, serializeCheckoutSession(session)); }, [session, ready]);

  useEffect(() => {
    if (!ready) return;
    const checkoutExpiresAt = session.endsAt;
    const paymentExpiresAt = session.paymentExpiresAt;
    const paymentOrderCreated = Boolean(session.paymentOrderRef && session.address);
    const sessionStep = session.step;
    const orderSubmitted = Boolean(session.orderRef && sessionStep === 3);
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (orderSubmitted) return;
      if (paymentOrderCreated) {
        const paymentDeadline = paymentExpiresAt ?? checkoutExpiresAt;
        if (paymentDeadline > current) return;
        clearPayment();
        setPaymentUri(""); setMemo("");
        setMessage("Your payment instructions expired. Create a new payment order; your checkout details are saved.");
        return;
      }
      if (checkoutExpiresAt > current) return;
      setSession(createCheckoutSession(current, holdMinutes));
      setPaymentUri(""); setMemo("");
      setMessage("Your checkout time ran out, so you are starting again.");
    }, 1_000);
    return () => clearInterval(interval);
  }, [ready, session.endsAt, session.paymentExpiresAt, session.paymentOrderRef, session.address, session.step, session.orderRef, holdMinutes, clearPayment]);

  const availableCoins = useMemo(() => Array.from(new Set(options.map((option) => option.coin))), [options]);
  const networks = useMemo(() => options.filter((option) => option.coin === session.coin).map((option) => option.network), [options, session.coin]);
  const usdTotal = session.usdPerGbp === null ? null : calculateUsdTotal(price, session.usdPerGbp);
  const paymentAmountLabel = session.coin ? formatPaymentAmount(session.coin, usdTotal) : "Choose a coin";
  const rateLine = formatRateLine(session.usdPerGbp);
  const canCreatePaymentOrder = Boolean(session.coin && session.network && contactValid(session) && session.agreed && session.usdPerGbp !== null);
  const paymentAmount = session.amount ?? paymentAmountLabel;
  const paymentOrderCreated = Boolean(session.paymentOrderRef && session.address);
  const displayedUsdTotal = paymentOrderCreated && session.amountUsd !== null ? session.amountUsd : usdTotal;
  const countdownTarget = paymentOrderCreated ? session.paymentExpiresAt ?? session.endsAt : session.endsAt;
  const countdownMilliseconds = countdownTarget - (now || session.endsAt - holdMinutes * 60_000);

  function setStep(step: CheckoutStep) { updateSession({ step }); }
  function chooseCoin(coin: string) { clearPayment(); updateSession({ coin, network: null }); }
  function chooseNetwork(network: string) { clearPayment(); updateSession({ network }); }

  async function generatePayment() {
    if (!session.coin || !session.network || generating) return;
    setGenerating(true); setAddressError("");
    try {
      const response = await fetch("/api/checkout/address", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ coin: session.coin, network: session.network }) });
      const payload = (await response.json()) as PaymentAddressResponse & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not generate an address.");
      const amountText = payload.amountText ?? payload.amount ?? paymentAmountLabel;
      updateSession({
        address: payload.address,
        amount: amountText,
        amountUsd: payload.amountUsd ?? usdTotal,
        usdPerGbp: payload.usdPerGbp ?? session.usdPerGbp,
        paymentReference: payload.paymentReference ?? null,
        paymentExpiresAt: payload.expiresAt ?? payload.paymentExpiresAt ?? null,
        paymentOrderRef: payload.orderRef ?? payload.ref ?? null,
      });
      setPaymentUri(payload.paymentUri ?? payload.address); setMemo(payload.memo ?? ""); setCopied(false);
    } catch (error) { setAddressError(error instanceof Error ? error.message : "Could not generate an address."); } finally { setGenerating(false); }
  }

  async function copyAddress() {
    if (!session.address) return;
    await copyText(session.address);
  }

  async function copyReference(reference: string) {
    await copyText(reference);
  }

  async function copyText(value: string) {
    try {
      if (!navigator.clipboard) throw new Error();
      await navigator.clipboard.writeText(value);
      setCopied(true); setCopyError(""); setTimeout(() => setCopied(false), 1500);
    } catch { setCopied(false); setCopyError("Copy failed; select and copy manually."); }
  }

  async function submitConfirmation() {
    if (!session.coin || !session.network || !session.address || !session.amount || submitting) return;
    const txid = session.txid.trim();
    if (!isPlausibleTxid(session.coin, session.network, txid)) { setOrderError("Enter a plausible transaction ID for this payment network."); return; }
    setSubmitting(true); setOrderError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          coin: session.coin, network: session.network, address: session.address, amountText: session.amount, priceUsd: usdTotal ?? undefined,
          delivery: session.delivery, contact: session.contact.trim(), platform: session.platform || null, accountNumber: session.accountNumber.trim() || null,
          server: session.server.trim() || null, broker: session.broker.trim() || null, txid, paymentReference: session.paymentReference ?? "", agreedTerms: session.agreed, orderRef: session.paymentOrderRef ?? undefined,
        }),
      });
      const payload = (await response.json()) as { ref?: string; orderRef?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not submit.");
      updateSession({ orderRef: payload.ref ?? payload.orderRef ?? session.orderRef, step: 3 });
    } catch (error) { setOrderError(error instanceof Error ? error.message : "Could not submit."); } finally { setSubmitting(false); }
  }

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-[var(--text-primary)]">
      <div id="checkout-main" tabIndex={-1} className="mx-auto max-w-2xl space-y-5 px-4 py-6 outline-none">
        {ready && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent)] bg-[var(--accent-subtle)] px-4 py-3 text-sm">
            <p>{paymentOrderCreated ? "Payment order held for" : "Checkout held for"} <span className="font-mono text-lg font-black tabular">{remaining(countdownMilliseconds)}</span></p>
            <p className="text-[var(--text-muted)]">{paymentOrderCreated ? "Your payment instructions expire separately; checkout details are saved in this browser." : "Your progress is saved in this browser."}</p>
          </div>
        )}
        {message && <p role="status" className="rounded-xl border border-[var(--border-strong)] px-4 py-3 text-sm">{message}</p>}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)]">
          <button type="button" onClick={() => updateSession({})} className="flex w-full items-center justify-between px-5 py-4"><span className="text-sm text-[var(--text-muted)]">Order summary</span><span className="font-bold">£{price}</span></button>
          <div className="space-y-4 border-t border-[var(--border)] px-5 pb-5 pt-4 text-sm">
            <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-sm border border-[var(--accent)] font-serif font-bold text-[var(--accent)]">PP</span><div className="flex-1"><p className="font-bold">Premium Pips</p><p className="text-[var(--text-muted)]">Lifetime license/access key</p></div><p className="font-bold">£{price.toFixed(2)}</p></div>
            <dl className="divide-y divide-[var(--border)]">
              <div className="flex justify-between py-2"><dt className="text-[var(--text-muted)]">Coin</dt><dd>{session.coin ? `${coinName(session.coin)} ${coinTicker(session.coin)}` : "Not chosen"}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-[var(--text-muted)]">Network</dt><dd>{session.network ?? "Not chosen"}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-[var(--text-muted)]">Status</dt><dd>{session.orderRef && session.step === 3 ? "Submitted for review" : "Draft"}</dd></div>
            </dl>
          </div>
        </section>

        <nav aria-label="Checkout progress">
          <ol className="flex items-center gap-2">
            {CHECKOUT_STEPS.map((label, index) => { const done = index < session.step; const current = index === session.step; return (
              <li key={label} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done ? "bg-[var(--accent)] text-[var(--on-accent)]" : current ? "border-2 border-[var(--accent)] text-[var(--accent)]" : "border border-[var(--border-strong)] text-[var(--text-hint)]"}`}>{done ? "+" : index + 1}</span>
                <span className={`hidden text-xs sm:inline ${current ? "font-bold" : "text-[var(--text-muted)]"}`}>{label}</span>{index < CHECKOUT_STEPS.length - 1 && <span className={`h-px flex-1 ${done ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} aria-hidden="true" />}
              </li>
            ); })}
          </ol>
        </nav>

        <div id="checkout-step" aria-live="polite">
          {session.step === 0 && (
            <section aria-labelledby="h-method" className="space-y-5">
              <div><h1 id="h-method" className="font-serif text-3xl">Choose how to pay</h1><p className="mt-2 text-[var(--text-muted)]">The license is £{price}, paid once. Pick a coin, then the network you will send it on.</p></div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5">
                <h2 className="text-sm font-bold">1. Coin</h2>
                <div role="radiogroup" aria-label="Coin" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {options.length === 0 ? <p className="text-sm text-[var(--text-muted)]">No payment methods are available yet. Contact support on Telegram.</p> : availableCoins.map((coin) => <button key={coin} type="button" role="radio" aria-checked={session.coin === coin} onClick={() => chooseCoin(coin)} className={`rounded-xl border p-4 text-left ${session.coin === coin ? "border-[var(--accent)] bg-[var(--accent-subtle)]" : "border-[var(--border)]"}`}><span className="mr-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface-overlay)] text-xs font-black">{coinTicker(coin).slice(0, 3)}</span><span><span className="block font-bold">{coinName(coin)} {coinTicker(coin)}</span><span className="block text-xs text-[var(--text-muted)]">{formatPaymentAmount(coin, usdTotal)}</span></span></button>)}
                </div>
              </div>
              <div className={`rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 ${session.coin ? "" : "opacity-60"}`}>
                <h2 className="text-sm font-bold">2. Network</h2>
                <div role="radiogroup" aria-label="Network" className="mt-3 space-y-3">{session.coin ? networks.map((network) => <button key={network} type="button" role="radio" aria-checked={session.network === network} onClick={() => chooseNetwork(network)} className={`block w-full rounded-xl border p-4 text-left font-bold ${session.network === network ? "border-[var(--accent)] bg-[var(--accent-subtle)]" : "border-[var(--border)]"}`}>{network}</button>) : <p className="text-sm text-[var(--text-muted)]">Choose a coin first.</p>}</div>
              </div>
              <p className="text-xs text-[var(--text-muted)]">Coin amounts are £{price} converted to US dollars. For coins other than USDT and USDC, send that dollar value at the market price in your wallet.</p>{rateLine && <p className="text-xs font-bold text-[var(--text-muted)]">{rateLine}</p>}
              {rateFailed && <p role="alert">We could not get today&apos;s exchange rate. Reload the page, or contact support before paying.</p>}
              <button type="button" disabled={!session.coin || !session.network} onClick={() => setStep(1)} className="btn-accent w-full rounded-xl py-4 disabled:cursor-not-allowed disabled:opacity-40">Continue</button>
            </section>
          )}

          {session.step === 1 && (
            <section aria-labelledby="h-delivery" className="space-y-5">
              <div><h1 id="h-delivery" className="font-serif text-3xl">Where should your key go?</h1><p className="mt-2 text-[var(--text-muted)]">After your {session.coin ? coinTicker(session.coin) : ""} payment on {session.network ?? ""} is confirmed, we send the key and you activate it on your account.</p></div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><h2 className="text-sm font-bold">Delivery channel</h2><div role="radiogroup" aria-label="Delivery channel" className="mt-3 grid grid-cols-2 gap-3">{(["email", "telegram"] as const).map((channel) => <button key={channel} type="button" role="radio" aria-checked={session.delivery === channel} onClick={() => updateSession({ delivery: channel })} className={`rounded-xl border p-4 text-left ${session.delivery === channel ? "border-[var(--accent)] bg-[var(--accent-subtle)]" : "border-[var(--border)]"}`}><span className="block font-bold">{channel === "email" ? "Email" : "Telegram"}</span><span className="block text-xs text-[var(--text-muted)]">{channel === "email" ? "Sent to your inbox" : "Sent as a message"}</span></button>)}</div>
                {session.delivery === "email" ? <div className="mt-4"><label htmlFor="email" className="text-sm font-bold">Email address</label><input id="email" type="email" autoComplete="email" value={session.contact} onChange={(event) => updateSession({ contact: event.target.value })} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 py-3 outline-none focus:border-[var(--accent)]" /><p className="mt-2 text-xs text-[var(--text-muted)]">Double-check this address. Your key is sent here.</p></div> : <div className="mt-4"><label htmlFor="telegram" className="text-sm font-bold">Telegram contact</label><input id="telegram" type="text" value={session.contact} onChange={(event) => updateSession({ contact: event.target.value })} placeholder="@username or numeric chat ID" className="mt-2 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 py-3" /></div>}
              </div>

              <DeliveryPreview />
              <OptionalAccount session={session} updateSession={updateSession} />
              <label className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 text-sm"><input type="checkbox" checked={session.agreed} onChange={(event) => updateSession({ agreed: event.target.checked })} className="mt-1 h-4 w-4 accent-[var(--accent)]" /><span>I accept the <Link href="/terms" className="underline underline-offset-4">license, refund and privacy terms</Link>, and I understand this is software, not an investment with guaranteed returns.</span></label>
              <div className="flex flex-col gap-3 sm:flex-row-reverse"><button type="button" disabled={!canCreatePaymentOrder} onClick={() => setStep(2)} className="btn-accent flex-1 rounded-xl py-4 disabled:cursor-not-allowed disabled:opacity-40">Create payment order</button><button type="button" onClick={() => setStep(0)} className="btn-ghost rounded-xl py-4">Back</button></div>
            </section>
          )}

          {session.step === 2 && (
            <section aria-labelledby="h-pay" className="space-y-5">
              <div><h1 id="h-pay" className="font-serif text-3xl">Send your payment</h1><p className="mt-2 text-[var(--text-muted)]">Payment instructions will appear here once the order is created.</p></div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><p className="text-sm text-[var(--text-muted)]">Amount due</p><p className="mt-1 text-3xl font-black">{paymentAmount}</p>{displayedUsdTotal !== null && <p className="mt-2 text-sm text-[var(--text-muted)]">£{price.toFixed(2)} = ${displayedUsdTotal.toFixed(2)} USD ({rateLine})</p>}<p className="mt-3 text-xs text-[var(--text-muted)]">Network: {session.network ?? "-"}</p></div>
              {rateFailed && !usdTotal && <p role="alert">We could not get today&apos;s exchange rate. Reload the page, or contact support before paying.</p>}
              {!session.address ? <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><h2 className="font-bold">Generate your payment address</h2><p className="mt-1 text-sm text-[var(--text-muted)]">Send only {session.coin ? coinTicker(session.coin) : ""} on {session.network}. Sending on another network can lose your funds.</p>{addressError && <p role="alert" className="mt-3">{addressError}</p>}<button type="button" onClick={generatePayment} disabled={generating || usdTotal === null} className="btn-accent mt-4 w-full rounded-xl py-4 disabled:opacity-40">{generating ? "Generating…" : "Generate address"}</button></div> : <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><p className="text-sm font-bold">Send {isStablecoin(session.coin ?? "") ? "exactly " : ""}{session.amount ?? paymentAmount} to this address</p><p className="mt-3 text-sm text-[var(--text-muted)]">Send only {session.coin ? coinTicker(session.coin) : ""} on {session.network}. Sending on another network can lose your funds.</p><div className="mt-4 flex justify-center"><PaymentQr value={paymentUri || session.address} alt={`QR code for the ${session.coin ? coinTicker(session.coin) : ""} address`} /></div><p className="mt-3 break-all rounded-xl border border-[var(--border-strong)] p-4 font-mono text-sm">{session.address}</p>{session.paymentReference && <p className="mt-3 break-all rounded-xl border border-[var(--border)] p-4 font-mono text-sm"><strong>Payment reference:</strong> {session.paymentReference}</p>}{memo && <p className="mt-3 text-sm"><strong>Memo/destination tag:</strong> {memo}</p>}<button type="button" onClick={copyAddress} className="btn-ghost mt-3 w-full rounded-xl py-3">{copied ? "Copied" : "Copy address"}</button>{session.paymentReference && <button type="button" onClick={() => copyReference(session.paymentReference!)} className="btn-ghost mt-3 w-full rounded-xl py-3">Copy payment reference</button>}{copyError && <p role="alert" className="mt-3 text-sm">{copyError}</p>}<p className="mt-3 text-xs text-[var(--text-muted)]">Check the coin, network and amount before you send. Crypto transfers cannot be reversed.</p></div>}
              <div className="flex flex-col gap-3 sm:flex-row-reverse">{session.address && <button type="button" onClick={() => setStep(3)} className="btn-accent flex-1 rounded-xl py-4">I have paid</button>}<button type="button" onClick={() => setStep(1)} className="btn-ghost rounded-xl py-4">Back</button></div>
            </section>
          )}

          {session.step === 3 && (
            <section aria-labelledby="h-confirm" className="space-y-5">
              {session.orderRef ? <><div><h1 id="h-confirm" className="font-serif text-3xl">Submitted for review</h1><p className="mt-2 text-[var(--text-muted)]">We will check your payment and send the key to {session.delivery === "email" ? session.contact || "your email" : session.contact || "your Telegram"}.</p></div><div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><p className="text-sm text-[var(--text-muted)]">Reference</p><p className="mt-1 break-all font-mono text-2xl font-black">{session.orderRef}</p><p className="mt-3 text-xs text-[var(--text-muted)]">Keep this reference. Quote it if you contact support.</p></div></> : <><div><h1 id="h-confirm" className="font-serif text-3xl">Confirm your payment</h1><p className="mt-2 text-[var(--text-muted)]">Paste the transaction ID (TXID) from your wallet. We check it and then send your key to {session.delivery === "email" ? session.contact || "your email" : session.contact || "your Telegram"}.</p></div><div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-5"><label htmlFor="txid" className="text-sm font-bold">Transaction ID (TXID)</label><input id="txid" value={session.txid} onChange={(event) => updateSession({ txid: event.target.value })} placeholder="Paste the TXID" autoComplete="off" spellCheck={false} className="mt-2 w-full rounded-xl border border-[var(--border-strong)] px-4 py-3 font-mono text-sm" /><p className="mt-2 text-xs text-[var(--text-muted)]">You can find it in your wallet&apos;s transaction history.</p>{orderError && <p role="alert" className="mt-3">{orderError}</p>}<button type="button" onClick={submitConfirmation} disabled={submitting || session.txid.trim().length < 8} className="btn-accent mt-4 w-full rounded-xl py-4 disabled:opacity-40">{submitting ? "Submitting…" : "Submit for review"}</button></div></>}
            </section>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--accent-subtle)] bg-[var(--surface-raised)] p-5"><p className="accent-text text-xs font-bold uppercase tracking-widest">Need help?</p><p className="mt-2 font-bold">Talk to us on Telegram</p><p className="mt-1 text-sm text-[var(--text-muted)]">Questions about checkout or activation. We will never ask for your password, seed phrase or private key.</p></div>
        <p className="pb-24 text-xs text-[var(--text-hint)]">Premium Pips is software, not investment advice. Trading carries a high risk of loss. Crypto transfers cannot be reversed, so check the coin, network and amount before you send.</p>
      </div>
    </div>
  );
}

function DeliveryPreview() {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-2xl border border-[var(--border)] p-0">
      <button type="button" aria-expanded={open} aria-controls="preview" onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between p-5 text-left font-bold">Preview the delivery message<span aria-hidden="true">{open ? "−" : "+"}</span></button>
      {open && <div id="preview" className="border-t border-[var(--border)] p-5"><div className="rounded-xl border border-[var(--border)] p-4"><p className="text-xs text-[var(--text-muted)]">From Premium Pips</p><p className="mt-1 font-bold">Your lifetime license/access key is ready</p><p className="mt-3 rounded-lg border border-[var(--border)] px-3 py-2 font-mono text-sm text-[var(--text-muted)]">PP-••••-••••-••••</p><p className="mt-3 text-xs text-[var(--text-muted)]">Sign in to the app and paste the key into Licence/Access code.</p></div></div>}
    </section>
  );
}

function OptionalAccount({ session, updateSession }: { session: CheckoutSession; updateSession: (patch: Partial<CheckoutSession>) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-2xl border border-[var(--border)] p-0">
      <button type="button" aria-expanded={open} aria-controls="account" onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between p-5 text-left font-bold">Trading account <span className="text-xs font-normal text-[var(--text-muted)]">Optional</span></button>
      {open && <div id="account" className="space-y-4 border-t border-[var(--border)] p-5"><p className="text-sm text-[var(--text-muted)]">The key activates on this account. You can also send these details later.</p><div role="radiogroup" aria-label="Platform" className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-base)] p-1">{TRADING_PLATFORMS.map((platform: TradingPlatform) => <button key={platform} type="button" role="radio" aria-checked={session.platform === platform} onClick={() => updateSession({ platform: session.platform === platform ? "" : platform })} className={`rounded-lg px-2 py-2 text-xs font-bold ${session.platform === platform ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--text-muted)]"}`}>{platform}</button>)}</div><div><label htmlFor="acc" className="text-sm font-bold">Account number</label><input id="acc" inputMode="numeric" value={session.accountNumber} onChange={(event) => updateSession({ accountNumber: event.target.value.replace(/\D/g, "") })} placeholder="e.g. 51234567" className="mt-2 w-full rounded-xl border border-[var(--border-strong)] px-4 py-3 font-mono" /></div><div><label htmlFor="srv" className="text-sm font-bold">Broker server</label><input id="srv" value={session.server} onChange={(event) => updateSession({ server: event.target.value })} placeholder="e.g. ICMarketsSC-Live" className="mt-2 w-full rounded-xl border border-[var(--border-strong)] px-4 py-3 font-mono" /></div><div><label htmlFor="broker" className="text-sm font-bold">Broker</label><input id="broker" value={session.broker} onChange={(event) => updateSession({ broker: event.target.value })} placeholder="Optional" className="mt-2 w-full rounded-xl border border-[var(--border-strong)] px-4 py-3" /></div></div>}
    </section>
  );
}
