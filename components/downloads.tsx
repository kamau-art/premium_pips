"use client";

import { useEffect, useState } from "react";
import { SignInDialog } from "@/components/sign-in-dialog";
import { siteConfig } from "@/lib/site-config";

type Where = "Windows" | "Android" | "iOS" | "macOS" | null;
type DialogState = { open: boolean; where: Where };

const downloads = [
  { title: "Windows & macOS", detail: "Windows 10 (64-bit) or later\nmacOS 12 Monterey or later", where: "Windows" as const },
  { title: "Android", detail: "Android 8.0 or later", where: "Android" as const, direct: true },
  { title: "iOS", detail: "iOS 16 or later", where: "iOS" as const },
  { title: "Web Terminal", detail: "No install required. Runs in your browser.", note: "Used on iOS, Windows and Mac devices.", where: null },
] as const;

export function Downloads() {
  const [dialog, setDialog] = useState<DialogState>({ open: false, where: null });
  const [androidUrl, setAndroidUrl] = useState(siteConfig.androidUrl);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((settings: { androidUrl?: string } | null) => { if (!cancelled && settings?.androidUrl) setAndroidUrl(settings.androidUrl); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <section id="download" className="bg-[var(--surface-base)] px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <span className="section-kicker">Free Download</span>
        <h2 aria-label="Every platform. Nothing to pay yet." className="mt-3 font-serif text-4xl sm:text-5xl">Every platform.<br />Nothing to pay yet.</h2>
        <p className="mx-auto mb-14 mt-4 max-w-xl text-lg text-[var(--text-muted)]">Explore the interface, run backtests, and connect your broker before you decide on a license. Availability varies by platform.</p>
        <ul className="grid grid-cols-1 gap-4 text-left md:grid-cols-2">
          {downloads.map((item) => {
            const isAndroid = item.title === "Android";
            const note = "note" in item ? item.note : undefined;
            return (
              <li key={item.title} className="panel flex flex-col p-6">
                <div className="mb-4 flex items-center gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-subtle)] font-mono text-xs font-bold text-[var(--accent)]">{item.title.slice(0, 3)}</span><h3 className="text-lg font-bold">{item.title}</h3></div>
                <p className="mb-2 whitespace-pre-line text-sm text-[var(--text-muted)]">{item.detail}</p>
                {note && <p className="mb-2 text-sm text-[var(--text-muted)]">{note}</p>}
                <div className="mt-auto pt-5">
                  {isAndroid ? (
                    androidUrl ? <a href={androidUrl} download className="btn-accent w-full rounded-xl py-3">Download for Android</a> : <button type="button" disabled className="btn-accent w-full rounded-xl py-3 opacity-40">Download for Android — verified APK pending</button>
                  ) : (
                    <button type="button" onClick={() => setDialog({ open: true, where: item.where })} className="btn-ghost w-full rounded-xl py-3">Sign up</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {dialog.open && <SignInDialog key={dialog.where ?? "web"} open onClose={() => setDialog({ open: false, where: null })} initialWhere={dialog.where} />}
    </section>
  );
}
