import { describe, expect, it } from "vitest";
import { checkoutOrderSchema, isPlausibleTxid } from "@/lib/checkout-schema";

const validOrder = {
  coin: "btc",
  network: "Bitcoin",
  address: "1BoatSLRHtKNngkdXEeobR76b53LETtpyT",
  amountText: "0.01 BTC",
  priceUsd: 500,
  delivery: "email",
  contact: "customer@example.com",
  platform: null,
  accountNumber: null,
  server: null,
  txid: "a".repeat(64),
  paymentReference: "PAY-1",
  agreedTerms: true,
  orderRef: "ORDER-1",
};

describe("checkout order schema", () => {
  it("accepts a complete email order", () => {
    expect(checkoutOrderSchema.safeParse(validOrder).success).toBe(true);
  });

  it("accepts a Telegram order and strips unknown secrets", () => {
    const result = checkoutOrderSchema.safeParse({
      ...validOrder,
      delivery: "telegram",
      contact: "@premium_pips",
      tradingPassword: "must-not-pass",
      seedPhrase: "must-not-pass",
      privateKey: "must-not-pass",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("tradingPassword");
      expect(result.data).not.toHaveProperty("seedPhrase");
      expect(result.data).not.toHaveProperty("privateKey");
    }
  });

  it("rejects invalid contact for the chosen delivery channel", () => {
    expect(checkoutOrderSchema.safeParse({ ...validOrder, contact: "not-an-email" }).success).toBe(false);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, delivery: "telegram", contact: "" }).success).toBe(false);
  });

  it("validates optional account fields when present", () => {
    expect(
      checkoutOrderSchema.safeParse({
        ...validOrder,
        platform: "MetaTrader 5",
        accountNumber: "51234567",
        server: "ICMarketsSC-Live",
        broker: "IC Markets",
      }).success,
    ).toBe(true);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, platform: "MetaTrader 5", accountNumber: "51A" }).success).toBe(false);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, platform: "Unknown" }).success).toBe(false);
  });

  it("rejects malformed transaction IDs", () => {
    expect(checkoutOrderSchema.safeParse({ ...validOrder, txid: "short" }).success).toBe(false);
    expect(isPlausibleTxid("eth", "Ethereum", `0x${"a".repeat(64)}`)).toBe(true);
    expect(isPlausibleTxid("eth", "Ethereum", "a".repeat(64))).toBe(false);
    expect(isPlausibleTxid("btc", "Bitcoin", "a".repeat(64))).toBe(true);
    expect(isPlausibleTxid("btc", "Bitcoin", "z".repeat(64))).toBe(false);
  });

  it("rejects incomplete payment details", () => {
    expect(checkoutOrderSchema.safeParse({ ...validOrder, coin: "" }).success).toBe(false);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, network: "" }).success).toBe(false);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, address: "" }).success).toBe(false);
    expect(checkoutOrderSchema.safeParse({ ...validOrder, amountText: "" }).success).toBe(false);
  });
});
