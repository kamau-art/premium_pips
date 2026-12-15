"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function PaymentQr({ value, alt }: { value: string; alt: string }) {
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, { margin: 1, width: 220, errorCorrectionLevel: "M" })
      .then((dataUrl) => { if (!cancelled) setSource(dataUrl); })
      .catch(() => { if (!cancelled) setSource(null); });
    return () => { cancelled = true; };
  }, [value]);

  return source ? <Image src={source} alt={alt} width={220} height={220} unoptimized className="rounded-xl bg-white p-2" /> : <p className="text-sm text-[var(--text-muted)]">Generating QR…</p>;
}
