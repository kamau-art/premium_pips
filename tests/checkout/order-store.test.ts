import { describe, expect, it } from "vitest";
import { MemoryOrderStore } from "@/lib/order-store";
import type { CheckoutOrderInput } from "@/lib/checkout-schema";

const paymentOrder = {
  coin: "btc",
  network: "Bitcoin",
  address: "1BoatSLRHtKNngkdXEeobR76b53LETtpyT",
  amount: "0.01 BTC",
  amountText: "0.01 BTC",
  amountUsd: 647.85,
  priceGbp: 500,
  usdPerGbp: 1.2957,
  paymentReference: "PAY-1",
  paymentExpiresAt: 100_000,
};

const validInput = {
  coin: "btc",
  network: "Bitcoin",
  address: paymentOrder.address,
  amountText: paymentOrder.amountText,
  priceUsd: 500,
  delivery: "email" as const,
  contact: "customer@example.com",
  platform: null,
  accountNumber: null,
  server: null,
  broker: null,
  txid: "a".repeat(64),
  paymentReference: paymentOrder.paymentReference,
  agreedTerms: true as const,
};

describe("memory order store", () => {
  it("creates order instructions and accepts one matching TXID submission", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    const order = store.createPaymentOrder(paymentOrder, 1_000);

    expect(order.status).toBe("payment_instructions");
    expect(order.ref).toBe("ORDER-1");

    const submitted = store.submitOrder("ORDER-1", { ...validInput, orderRef: "ORDER-1" } as CheckoutOrderInput, 2_000);
    expect(submitted.status).toBe("submitted_for_review");
    expect(submitted.txid).toBe("a".repeat(64));
    expect(submitted.contact).toBe("customer@example.com");
    expect(store.submittedTxids()).toContain("a".repeat(64));
  });

  it("rejects expired, mismatched, incomplete, duplicate, or repeated submissions", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    store.createPaymentOrder(paymentOrder, 1_000);

    expect(() => store.submitOrder("ORDER-1", validInput, 101_000)).toThrow("Order expired");
    expect(() => store.submitOrder("ORDER-1", { ...validInput, address: "wrong" }, 2_000)).toThrow("Payment order mismatch");
    expect(() => store.submitOrder("ORDER-1", { ...validInput, coin: "eth" }, 2_000)).toThrow("Payment order mismatch");
    expect(() => store.submitOrder("ORDER-1", { ...validInput, amountText: "wrong" }, 2_000)).toThrow("Payment order mismatch");
    expect(() => store.submitOrder("ORDER-1", validInput, 2_000)).not.toThrow();
    expect(() => store.submitOrder("ORDER-1", validInput, 2_000)).toThrow("Order already submitted");
  });

  it("rejects submission at the exact expiry boundary", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    store.createPaymentOrder({ ...paymentOrder, paymentExpiresAt: 2_000 }, 1_000);
    expect(() => store.submitOrder("ORDER-1", validInput, 2_000)).toThrow("Order expired");
  });

  it("rejects a transaction ID already used by another order", () => {
    let nextId = 0;
    const store = new MemoryOrderStore(() => `ORDER-${++nextId}`);
    store.createPaymentOrder(paymentOrder, 1_000);
    store.createPaymentOrder({ ...paymentOrder, address: "other", paymentReference: "PAY-2" }, 1_000);
    store.submitOrder("ORDER-1", validInput, 2_000);

    expect(() => store.submitOrder("ORDER-2", { ...validInput, address: "other", paymentReference: "PAY-2" }, 2_000)).toThrow("Duplicate transaction ID");
  });

  it("resets key-sent state before replacement key delivery", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    store.createPaymentOrder(paymentOrder, 1_000);
    store.submitOrder("ORDER-1", validInput, 2_000);
    store.verifyPayment("ORDER-1");
    store.markKeyIssued("ORDER-1");
    store.markKeySent("ORDER-1");

    const reset = store.resetKeyForReissue("ORDER-1", 3_000);
    expect(reset.status).toBe("key_issued");
    expect(reset.keySentAt).toBeNull();
    expect(reset.keyIssuedAt).toBe(3_000);
  });

  it("rejects key-sent transitions before a key is issued", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    store.createPaymentOrder(paymentOrder, 1_000);
    expect(() => store.markKeySent("ORDER-1")).toThrow("Key is not issued");
  });

  it("supports payment verification and rejection only from review states", () => {
    const store = new MemoryOrderStore(() => "ORDER-1");
    store.createPaymentOrder(paymentOrder, 1_000);
    expect(() => store.verifyPayment("ORDER-1")).toThrow("Order is not submitted for review");

    store.submitOrder("ORDER-1", validInput, 2_000);
    expect(store.verifyPayment("ORDER-1").status).toBe("payment_verified");
    expect(() => store.rejectOrder("ORDER-1")).toThrow("Order cannot be rejected");
  });
});
