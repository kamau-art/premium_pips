import { describe, expect, it } from "vitest";
import {
  CHECKOUT_SESSION_KEY,
  createCheckoutSession,
  restoreCheckoutSession,
  serializeCheckoutSession,
  type CheckoutSession,
} from "@/lib/checkout-session";

describe("checkout session", () => {
  it("restores an active checkout", () => {
    const session: CheckoutSession = {
      ...createCheckoutSession(1_000, 45),
      step: 2,
      coin: "btc",
      network: "Bitcoin",
      delivery: "telegram",
      contact: "@premium_pips",
      platform: "MetaTrader 5",
      accountNumber: "51234567",
      server: "ICMarketsSC-Live",
      broker: "IC Markets",
      agreed: true,
      paymentOrderRef: "PAYMENT-ORDER-1",
      orderRef: "PP-ORDER-1",
      usdPerGbp: 1.2957,
      address: "payment-address",
      amount: "0.01 BTC",
      amountUsd: 647.85,
      paymentReference: "PAY-1",
      paymentExpiresAt: 1_000_000,
      txid: "a".repeat(64),
    };

    const restored = restoreCheckoutSession(serializeCheckoutSession(session), 2_000);
    expect(restored).toEqual(session);
    expect(CHECKOUT_SESSION_KEY).toBe("premium_pips_checkout_session");
  });

  it("rejects prototype keys, unknown payment methods, excessive fields, and malformed account details", () => {
    const session = createCheckoutSession(1_000, 45);
    for (const key of ["__proto__", "constructor", "prototype", "toString", "hasOwnProperty"]) {
      expect(restoreCheckoutSession(serializeCheckoutSession({ ...session, coin: key }), 1_000)).toBeNull();
      expect(restoreCheckoutSession(serializeCheckoutSession({ ...session, coin: null, network: key }), 1_000)).toBeNull();
    }
    expect(restoreCheckoutSession(serializeCheckoutSession({ ...session, coin: "btc", network: "Ethereum" }), 1_000)).toBeNull();
    expect(restoreCheckoutSession(serializeCheckoutSession({ ...session, contact: "x".repeat(321) }), 1_000)).toBeNull();
    expect(restoreCheckoutSession(serializeCheckoutSession({ ...session, accountNumber: "12A" }), 1_000)).toBeNull();
  });

  it("rejects expired checkout sessions", () => {
    const session = createCheckoutSession(1_000, 45);
    expect(restoreCheckoutSession(serializeCheckoutSession(session), session.endsAt + 1)).toBeNull();
  });

  it("rejects corrupted or incompatible checkout sessions", () => {
    expect(restoreCheckoutSession("not-json", 1_000)).toBeNull();
    expect(restoreCheckoutSession(JSON.stringify({ version: 999 }), 1_000)).toBeNull();
    expect(restoreCheckoutSession(JSON.stringify({ version: 1, endsAt: 2_000, step: 9 }), 1_000)).toBeNull();
  });
});
