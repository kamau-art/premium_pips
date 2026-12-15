"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Combobox } from "@/components/combobox";
import { brokers, knownServers, platforms } from "@/lib/broker-data";
import { siteConfig } from "@/lib/site-config";

const ACCESS_CODE_NOT_ACCEPTED = "Access code not accepted. Check it and try again.";
const WHERE_OPTIONS = ["Windows", "Android", "iOS", "macOS"] as const;
const INSTALL_STEPS = ["Open MetaEditor (F4).", "Compile the EA (F7).", "Load it in MT5.", "Set it up."];
type Where = (typeof WHERE_OPTIONS)[number] | null;

function telegramHandle(url: string): string {
  try {
    const first = new URL(url).pathname.split("/").filter(Boolean)[0] ?? "";
    return first ? `@${first}` : "";
  } catch {
    return "";
  }
}

export function SignInDialog({
  open,
  onClose,
  initialWhere = null,
}: {
  open: boolean;
  onClose: () => void;
  initialWhere?: Where;
}) {
  const [where, setWhere] = useState<Where>(initialWhere);
  const [broker, setBroker] = useState("");
  const [platform, setPlatform] = useState("");
  const [account, setAccount] = useState("");
  const [server, setServer] = useState("");
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [verified, setVerified] = useState(false);
  const [telegramUrl, setTelegramUrl] = useState(siteConfig.telegramUrl);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings: { telegramUrl?: string } | null) => { if (!cancelled && settings?.telegramUrl) setTelegramUrl(settings.telegramUrl); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const windowsOrMac = where === "Windows" || where === "macOS";
  const canSubmit = Boolean(broker && platform && where && account && server && code && (!windowsOrMac || installed));
  const serverOptions = Object.prototype.hasOwnProperty.call(knownServers, broker) ? knownServers[broker] ?? [] : [];

  async function verifyAccess(event: React.FormEvent) {
    event.preventDefault();
    if (!canSubmit || checking) return;
    setChecking(true);
    setError("");
    setVerified(false);
    try {
      const response = await fetch("/api/access/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
        cache: "no-store",
      });
      if (!response.ok) throw new Error();
      const result = (await response.json()) as { valid?: boolean };
      if (result.valid) setVerified(true);
      else setError(ACCESS_CODE_NOT_ACCEPTED);
    } catch {
      setError(ACCESS_CODE_NOT_ACCEPTED);
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex justify-center bg-black/60 sm:items-center sm:p-4" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="signup-title" className="flex h-full w-full flex-col overflow-hidden border border-[var(--border)] bg-[var(--surface-raised)] sm:h-auto sm:max-h-[92vh] sm:max-w-md sm:rounded-2xl">
        <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--surface-base)] px-5 py-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-sm border border-[var(--accent)] font-serif font-bold text-[var(--accent)]">PP</span>
          <span className="brand-name text-xl">Premium Pips</span>
          <h2 id="signup-title" className="sr-only">Sign up</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 ml-auto rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">×</button>
        </header>

        <form onSubmit={verifyAccess} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          <ul className="grid grid-cols-3 gap-2">
            {["Strategy settings", "Position control", "Live overview"].map((item) => (
              <li key={item} className="rounded-xl border border-[var(--accent-shadow)] bg-[var(--accent-subtle)] px-1 py-3 text-center text-xs font-bold">{item}</li>
            ))}
          </ul>

          <Combobox label="Broker" options={[...brokers]} value={broker} onChange={(next) => { setBroker(next); setServer(""); }} placeholder="Select your broker" />
          <Combobox label="Platform" options={[...platforms]} value={platform} onChange={setPlatform} placeholder="Select your platform" />

          <fieldset>
            <legend className="mb-1.5 text-sm font-bold">Where the bot is running</legend>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Where the bot is running">
              {WHERE_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={where === option}
                  onClick={() => { setWhere(option); setInstalled(false); }}
                  className={`rounded-xl border px-4 py-3 text-sm font-bold ${where === option ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]" : "border-[var(--border-strong)]"}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          {windowsOrMac && !installed && (
            <section aria-label="Install guide" className="rounded-xl border border-[var(--accent)] bg-[var(--accent-subtle)] p-4">
              <h3 className="font-bold">Install the EA in MT5 first</h3>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">
                {INSTALL_STEPS.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <button type="button" onClick={() => setInstalled(true)} className="btn-accent mt-4 w-full rounded-xl py-3">Got it</button>
            </section>
          )}

          <div>
            <label htmlFor="su-account" className="mb-1.5 block text-sm font-bold">Broker Account ID</label>
            <input id="su-account" inputMode="numeric" autoComplete="off" value={account} onChange={(event) => setAccount(event.target.value.replace(/\D/g, ""))} placeholder="e.g. 1112233" className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] px-4 py-3 outline-none focus:border-[var(--accent)]" />
          </div>

          <Combobox label="Broker Server Name" options={[...serverOptions]} value={server} onChange={setServer} placeholder="Select your broker server" allowCustom />

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="su-code" className="text-sm font-bold">Licence/Access code</label>
              <Link href="/checkout" className="text-sm font-bold text-[var(--accent)] hover:underline">Get code</Link>
            </div>
            <div className="relative">
              <input id="su-code" type={showCode ? "text" : "password"} autoComplete="off" value={code} onChange={(event) => { setCode(event.target.value); setVerified(false); setError(""); }} placeholder="Licence/Access code" className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-base)] py-3 pl-4 pr-12 outline-none focus:border-[var(--accent)]" />
              <button type="button" onClick={() => setShowCode((value) => !value)} aria-label={showCode ? "Hide licence/access code" : "Show licence/access code"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)]">{showCode ? (
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" y1="2" x2="22" y2="22" /></svg>
              ) : (
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
              )}</button>
            </div>
          </div>

          {verified ? (
            <div role="status" className="space-y-4 rounded-2xl border border-[var(--accent)] bg-[var(--accent-subtle)] p-5 text-center">
              <p className="font-black">CORRECT ACCESS CODE ENTERED. CONTACT ADMIN FOR SERVICE BOT ACTIVATION</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {telegramUrl ? (
                  <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className="btn-accent rounded-xl py-3">Contact on Telegram {telegramHandle(telegramUrl)}</a>
                ) : <p className="text-sm text-[var(--text-muted)]">Contact on Telegram — link pending</p>}
              </div>
            </div>
          ) : (
            <>
              <button type="submit" disabled={!canSubmit || checking} className="btn-accent w-full rounded-xl py-4 disabled:cursor-not-allowed disabled:opacity-40">{checking ? "Checking…" : "Sign in"}</button>
              {error && <p role="status" className="text-sm text-[var(--text-muted)]">{error}</p>}
            </>
          )}
        </form>
      </div>
    </div>
  );
}
