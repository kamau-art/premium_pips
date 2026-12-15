import { describe, expect, it } from "vitest";
import { checkoutOptions, findCheckoutOption } from "@/lib/checkout-options";
import { UnconfiguredPaymentProvider } from "@/lib/payment-provider";

describe("checkout options", () => {
  it("offers only verified supported coin and network combinations", () => {
    expect(checkoutOptions).toEqual([
      { coin: "btc", network: "Bitcoin" },
      { coin: "sol", network: "Solana" },
      { coin: "eth", network: "Ethereum" },
      { coin: "bnb", network: "BNB Smart Chain (BEP-20)" },
      { coin: "usdt", network: "Tron (TRC-20)" },
    ]);
    expect(findCheckoutOption("BTC", "Bitcoin")?.coin).toBe("btc");
    expect(findCheckoutOption("btc", "Ethereum")).toBeNull();
    expect(findCheckoutOption("usdc", "Base")).toBeNull();
  });
});

describe("payment provider boundary", () => {
  it("fails safely when no real provider is configured", async () => {
    const provider = new UnconfiguredPaymentProvider();
    await expect(
      provider.createPaymentOrder({
        orderRef: "ORDER-1",
        paymentReference: "PAY-1",
        coin: "btc",
        network: "Bitcoin",
        amountUsd: 647.85,
        priceGbp: 500,
        expiresAt: 1_000,
      }),
    ).rejects.toThrow("Payment provider is not configured");
  });
});
