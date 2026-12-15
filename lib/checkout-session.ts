import { checkoutOptions } from "@/lib/checkout-options";

export const CHECKOUT_SESSION_KEY = "premium_pips_checkout_session";
export const CHECKOUT_STEPS = ["Method", "Delivery", "Pay", "Confirm"] as const;
export const TRADING_PLATFORMS = ["MetaTrader 4", "MetaTrader 5", "cTrader"] as const;
export type TradingPlatform = (typeof TRADING_PLATFORMS)[number];
export type DeliveryChannel = "email" | "telegram";
export type CheckoutStep = 0 | 1 | 2 | 3;

export type CheckoutSession = {
  version: 1;
  endsAt: number;
  step: CheckoutStep;
  coin: string | null;
  network: string | null;
  delivery: DeliveryChannel;
  contact: string;
  platform: TradingPlatform | "";
  accountNumber: string;
  server: string;
  broker: string;
  agreed: boolean;
  paymentOrderRef: string | null;
  orderRef: string | null;
  usdPerGbp: number | null;
  address: string | null;
  amount: string | null;
  amountUsd: number | null;
  paymentReference: string | null;
  paymentExpiresAt: number | null;
  txid: string;
};

export function createCheckoutSession(now = Date.now(), holdMinutes = 45): CheckoutSession {
  return {
    version: 1,
    endsAt: now + holdMinutes * 60_000,
    step: 0,
    coin: null,
    network: null,
    delivery: "email",
    contact: "",
    platform: "",
    accountNumber: "",
    server: "",
    broker: "",
    agreed: false,
    paymentOrderRef: null,
    orderRef: null,
    usdPerGbp: null,
    address: null,
    amount: null,
    amountUsd: null,
    paymentReference: null,
    paymentExpiresAt: null,
    txid: "",
  };
}

export function serializeCheckoutSession(session: CheckoutSession): string {
  return JSON.stringify(session);
}

export function restoreCheckoutSession(raw: string | null, now = Date.now()): CheckoutSession | null {
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (!isCheckoutSession(value)) return null;
    if (value.endsAt <= now) return null;
    return value;
  } catch {
    return null;
  }
}

function isCheckoutSession(value: unknown): value is CheckoutSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Record<string, unknown>;
  const stringFields = ["contact", "platform", "accountNumber", "server", "broker", "txid"];
  const nullableStringFields = ["coin", "network", "paymentOrderRef", "orderRef", "address", "amount", "paymentReference"];
  const nullableNumberFields = ["usdPerGbp", "amountUsd", "paymentExpiresAt"];
  if (session.version !== 1 || typeof session.endsAt !== "number" || !Number.isFinite(session.endsAt)) return false;
  if (!Number.isInteger(session.step) || Number(session.step) < 0 || Number(session.step) > 3) return false;
  if (session.delivery !== "email" && session.delivery !== "telegram") return false;
  if (typeof session.agreed !== "boolean") return false;
  if (!stringFields.every((field) => typeof session[field] === "string")) return false;
  if (!nullableStringFields.every((field) => session[field] === null || typeof session[field] === "string")) return false;
  if (!nullableNumberFields.every((field) => session[field] === null || (typeof session[field] === "number" && Number.isFinite(session[field])))) return false;
  if (session.platform !== "" && !TRADING_PLATFORMS.includes(session.platform as TradingPlatform)) return false;

  const stringLengths: Record<string, number> = { contact: 320, accountNumber: 32, server: 160, broker: 160, txid: 256 };
  if (Object.entries(stringLengths).some(([field, max]) => String(session[field]).length > max)) return false;
  if (typeof session.accountNumber === "string" && session.accountNumber && !/^\d+$/.test(session.accountNumber)) return false;
  if (session.coin !== null && (typeof session.coin !== "string" || session.coin.length > 32 || !/^[a-zA-Z0-9]+$/.test(session.coin))) return false;
  if (session.coin && !checkoutOptions.some((option) => option.coin === session.coin)) return false;
  if (session.network !== null && (typeof session.network !== "string" || session.network.length > 100)) return false;
  if (session.network && !checkoutOptions.some((option) => option.coin === session.coin && option.network === session.network)) return false;
  if (session.paymentOrderRef !== null && (typeof session.paymentOrderRef !== "string" || session.paymentOrderRef.length > 128)) return false;
  if (session.orderRef !== null && (typeof session.orderRef !== "string" || session.orderRef.length > 128)) return false;
  if (session.address !== null && (typeof session.address !== "string" || session.address.length > 256)) return false;
  if (session.amount !== null && (typeof session.amount !== "string" || session.amount.length > 256)) return false;
  if (session.paymentReference !== null && (typeof session.paymentReference !== "string" || session.paymentReference.length > 256)) return false;
  return true;
}
