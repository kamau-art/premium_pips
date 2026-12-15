import { describe, expect, it } from "vitest";
import { createCheckoutPaymentOrder } from "@/lib/checkout-service";
import { MemoryOrderStore } from "@/lib/order-store";
import type { PaymentProvider } from "@/lib/payment-provider";

function mockProvider(): PaymentProvider & { calls: unknown[] } {
  const calls: unknown[] = [];
  return {
    calls,
    async createPaymentOrder(input) {
      calls.push(input);
      return {
        address: `address-for-${input.orderRef}`,
        amountText: `exact-${input.amountUsd}`,
        paymentUri: `payment-uri-${input.orderRef}`,
        memo: null,
      };
    },
  };
}

describe("createCheckoutPaymentOrder", () => {
  it("creates uniquely referenced exact payment instructions at the server-computed total", async () => {
    const provider = mockProvider();
    const store = new MemoryOrderStore(() => "ORDER-1");
    const result = await createCheckoutPaymentOrder(
      { coin: "btc", network: "Bitcoin" },
      { provider, store, priceGbp: 500, usdPerGbp: 1.2957, now: 1_000, holdMinutes: 45, orderRefFactory: () => "ORDER-1", paymentReferenceFactory: () => "PAY-1" },
    );

    expect(result.address).toBe("address-for-ORDER-1");
    expect(result.amountText).toBe("exact-647.85");
    expect(result.amount).toBe("exact-647.85");
    expect(result.amountUsd).toBe(647.85);
    expect(result.priceGbp).toBe(500);
    expect(result.usdPerGbp).toBe(1.2957);
    expect(result.orderRef).toBe("ORDER-1");
    expect(result.ref).toBe("ORDER-1");
    expect(result.paymentReference).toBe("PAY-1");
    expect(result.paymentUri).toBe("payment-uri-ORDER-1");
    expect(result.expiresAt).toBe(2_701_000);
    expect(result.paymentExpiresAt).toBe(2_701_000);
    expect(provider.calls).toEqual([
      {
        orderRef: "ORDER-1",
        paymentReference: "PAY-1",
        coin: "btc",
        network: "Bitcoin",
        amountUsd: 647.85,
        priceGbp: 500,
        expiresAt: 2_701_000,
      },
    ]);
  });

  it("rejects unsupported payment methods before calling a provider", async () => {
    const provider = mockProvider();
    await expect(
      createCheckoutPaymentOrder(
        { coin: "usdc", network: "Base" },
        { provider, store: new MemoryOrderStore(), priceGbp: 500, usdPerGbp: 1.2957 },
      ),
    ).rejects.toThrow("Unsupported payment method");
    expect(provider.calls).toEqual([]);
  });

  it("rejects missing or invalid exchange rates", async () => {
    await expect(
      createCheckoutPaymentOrder(
        { coin: "btc", network: "Bitcoin" },
        { provider: mockProvider(), store: new MemoryOrderStore(), priceGbp: 500, usdPerGbp: 0 },
      ),
    ).rejects.toThrow("Exchange rate unavailable");
  });
});
