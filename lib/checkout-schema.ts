import { z } from "zod";
import { TRADING_PLATFORMS } from "@/lib/checkout-session";

const HEX_64 = /^[a-fA-F0-9]{64}$/;
const ETH_TXID = /^0x[a-fA-F0-9]{64}$/;
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]+$/;

export function isPlausibleTxid(coin: string, network: string, txid: string): boolean {
  const value = txid.trim();
  const normalizedCoin = coin.toLowerCase();
  const normalizedNetwork = network.toLowerCase();

  if (normalizedCoin === "eth" || normalizedCoin === "bnb") return ETH_TXID.test(value);
  if (normalizedCoin === "sol") return value.length >= 87 && value.length <= 88 && BASE58.test(value);
  if (normalizedCoin === "btc" || normalizedCoin === "trx") return HEX_64.test(value);
  if (normalizedCoin === "usdt") {
    if (normalizedNetwork.includes("trc-20") || normalizedNetwork.includes("tron")) return HEX_64.test(value);
    if (normalizedNetwork.includes("bep-20") || normalizedNetwork.includes("bnb")) return ETH_TXID.test(value);
    if (normalizedNetwork.includes("erc-20") || normalizedNetwork.includes("ethereum")) return ETH_TXID.test(value);
    if (normalizedNetwork.includes("solana")) return value.length >= 87 && value.length <= 88 && BASE58.test(value);
  }

  return value.length >= 8 && value.length <= 256;
}

function isTelegramContact(value: string): boolean {
  const contact = value.trim();
  if (/^-?\d+$/.test(contact)) return true;
  if (/^@?[A-Za-z0-9_]{5,32}$/.test(contact)) return true;

  try {
    const url = new URL(contact);
    return url.protocol === "https:" && (url.hostname === "t.me" || url.hostname === "telegram.me");
  } catch {
    return false;
  }
}

export const checkoutOrderSchema = z
  .object({
    coin: z.string().trim().min(1).max(32).regex(/^[a-zA-Z0-9]+$/),
    network: z.string().trim().min(1).max(100),
    address: z.string().trim().min(1).max(256),
    amountText: z.string().trim().min(1).max(256).optional(),
    priceUsd: z.number().nonnegative().optional(),
    delivery: z.enum(["email", "telegram"]),
    contact: z.string().trim().min(1).max(320),
    platform: z.enum(TRADING_PLATFORMS).nullable().optional(),
    accountNumber: z.string().trim().regex(/^\d+$/).nullable().optional(),
    server: z.string().trim().max(160).nullable().optional(),
    broker: z.string().trim().max(160).nullable().optional(),
    txid: z.string().trim().min(8).max(256),
    paymentReference: z.string().trim().min(1).max(256),
    agreedTerms: z.literal(true).optional(),
    orderRef: z.string().trim().min(1).max(128).optional(),
  })
  .superRefine((order, ctx) => {
    if (order.delivery === "email") {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.contact);
      if (!validEmail) ctx.addIssue({ code: "custom", path: ["contact"], message: "Enter a valid email address." });
    } else if (!isTelegramContact(order.contact)) {
      ctx.addIssue({ code: "custom", path: ["contact"], message: "Enter a valid Telegram username or chat ID." });
    }

    if (!isPlausibleTxid(order.coin, order.network, order.txid)) {
      ctx.addIssue({ code: "custom", path: ["txid"], message: "Enter a plausible transaction ID for this payment network." });
    }
  });

export type CheckoutOrderInput = z.infer<typeof checkoutOrderSchema>;
