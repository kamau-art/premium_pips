import { randomUUID } from "node:crypto";
import type { CheckoutOrderInput } from "@/lib/checkout-schema";
import type { DeliveryChannel, TradingPlatform } from "@/lib/checkout-session";

export type OrderStatus =
  | "payment_instructions"
  | "submitted_for_review"
  | "payment_verified"
  | "key_issued"
  | "key_sent"
  | "rejected";

export type PaymentOrderDetails = {
  coin: string;
  network: string;
  address: string;
  amount: string;
  amountText?: string;
  amountUsd: number;
  priceGbp: number;
  usdPerGbp: number;
  paymentReference: string;
  paymentExpiresAt: number;
};

export type CheckoutOrder = PaymentOrderDetails & {
  id: string;
  ref: string;
  createdAt: number;
  status: OrderStatus;
  amountText: string;
  delivery: DeliveryChannel | null;
  contact: string | null;
  platform: TradingPlatform | null;
  accountNumber: string | null;
  server: string | null;
  broker: string | null;
  txid: string | null;
  submittedAt: number | null;
  verifiedAt: number | null;
  keyIssuedAt: number | null;
  keySentAt: number | null;
  rejectedAt: number | null;
  events: Array<{ at: number; type: string; detail?: string }>;
};

function normalizeTxid(value: string, coin = ""): string {
  const trimmed = value.trim();
  if (coin.toLowerCase() === "sol") return trimmed;
  if (["btc", "eth", "bnb", "trx", "usdt", "usdc"].includes(coin.toLowerCase())) return trimmed.toLowerCase();
  return trimmed;
}

export class MemoryOrderStore {
  private orders = new Map<string, CheckoutOrder>();

  constructor(private readonly idFactory: () => string = randomUUID) {}

  createPaymentOrder(details: PaymentOrderDetails, now = Date.now(), refOverride?: string): CheckoutOrder {
    const ref = refOverride ?? this.idFactory();
    const id = randomUUID();
    const amountText = details.amountText ?? details.amount;
    const order: CheckoutOrder = {
      ...details,
      id,
      ref,
      createdAt: now,
      status: "payment_instructions",
      amountText,
      delivery: null,
      contact: null,
      platform: null,
      accountNumber: null,
      server: null,
      broker: null,
      txid: null,
      submittedAt: null,
      verifiedAt: null,
      keyIssuedAt: null,
      keySentAt: null,
      rejectedAt: null,
      events: [{ at: now, type: "payment_instructions_created" }],
    };
    this.orders.set(ref, order);
    return { ...order };
  }

  get(ref: string): CheckoutOrder | null {
    const order = this.orders.get(ref);
    return order ? { ...order } : null;
  }

  list(): CheckoutOrder[] {
    return Array.from(this.orders.values()).map((order) => ({ ...order }));
  }

  findByAddress(address: string, coin: string, network: string): CheckoutOrder | null {
    const order = Array.from(this.orders.values()).find(
      (candidate) =>
        candidate.address === address &&
        candidate.coin === coin.toLowerCase() &&
        candidate.network === network &&
        candidate.status === "payment_instructions",
    );
    return order ? { ...order } : null;
  }

  submitOrder(ref: string, input: CheckoutOrderInput, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    if (order.status !== "payment_instructions") throw new Error("Order already submitted");
    if (order.paymentExpiresAt <= now) throw new Error("Order expired");

    const coin = input.coin.toLowerCase();
    const addressMatch = input.address === order.address;
    const coinMatch = coin === order.coin;
    const networkMatch = input.network === order.network;
    const amountMatch = input.amountText === order.amountText;
    if (!addressMatch || !coinMatch || !networkMatch || !amountMatch) throw new Error("Payment order mismatch");

    if (input.paymentReference !== order.paymentReference) throw new Error("Payment order mismatch");

    const txid = normalizeTxid(input.txid, input.coin);
    const duplicate = Array.from(this.orders.values()).some(
      (candidate) => candidate.ref !== ref && candidate.txid && normalizeTxid(candidate.txid, candidate.coin) === txid,
    );
    if (duplicate) throw new Error("Duplicate transaction ID");

    order.delivery = input.delivery;
    order.contact = input.contact.trim();
    order.platform = input.platform ?? null;
    order.accountNumber = input.accountNumber?.trim() || null;
    order.server = input.server?.trim() || null;
    order.broker = input.broker?.trim() || null;
    order.txid = txid;
    order.status = "submitted_for_review";
    order.submittedAt = now;
    order.events.push({ at: now, type: "submitted_for_review" });
    return { ...order };
  }

  correctAccount(
    ref: string,
    account: { platform: TradingPlatform | null; accountNumber: string | null; server: string | null; broker: string | null },
    now = Date.now(),
  ): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    order.platform = account.platform;
    order.accountNumber = account.accountNumber;
    order.server = account.server?.trim() || null;
    order.broker = account.broker?.trim() || null;
    order.events.push({ at: now, type: "account_corrected" });
    return { ...order };
  }

  verifyPayment(ref: string, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    if (order.status !== "submitted_for_review") throw new Error("Order is not submitted for review");
    order.status = "payment_verified";
    order.verifiedAt = now;
    order.events.push({ at: now, type: "payment_verified" });
    return { ...order };
  }

  rejectOrder(ref: string, detail?: string, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    if (order.status !== "submitted_for_review" && order.status !== "payment_instructions") {
      throw new Error("Order cannot be rejected");
    }
    order.status = "rejected";
    order.rejectedAt = now;
    order.events.push({ at: now, type: "rejected", detail });
    return { ...order };
  }

  markKeyIssued(ref: string, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    order.status = "key_issued";
    order.keyIssuedAt = now;
    order.events.push({ at: now, type: "key_issued" });
    return { ...order };
  }

  resetKeyForReissue(ref: string, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    order.status = "key_issued";
    order.keyIssuedAt = now;
    order.keySentAt = null;
    order.events.push({ at: now, type: "key_reissued" });
    return { ...order };
  }

  markKeySent(ref: string, now = Date.now()): CheckoutOrder {
    const order = this.orders.get(ref);
    if (!order) throw new Error("Order not found");
    if (order.status !== "key_issued") throw new Error("Key is not issued");
    order.status = "key_sent";
    order.keySentAt = now;
    order.events.push({ at: now, type: "key_sent" });
    return { ...order };
  }

  submittedTxids(): string[] {
    return Array.from(this.orders.values())
      .map((order) => order.txid)
      .filter((txid): txid is string => Boolean(txid));
  }
}

const globalForOrders = globalThis as typeof globalThis & { __premiumPipsOrderStore?: MemoryOrderStore };
export const orderStore = globalForOrders.__premiumPipsOrderStore ?? new MemoryOrderStore();
globalForOrders.__premiumPipsOrderStore = orderStore;
