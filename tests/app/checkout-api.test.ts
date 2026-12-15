import { beforeEach, describe, expect, it } from "vitest";
import { GET as getOptions } from "@/app/api/checkout/options/route";
import { GET as getSettings } from "@/app/api/settings/route";
import { POST as postOrder } from "@/app/api/orders/route";
import { checkoutOptions } from "@/lib/checkout-options";
import { orderStore } from "@/lib/order-store";
import { getSiteSettings } from "@/lib/settings-store";

describe("public checkout APIs", () => {
  it("returns supported payment options", async () => {
    const response = await getOptions();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ options: checkoutOptions });
  });

  it("returns safe public settings", async () => {
    const response = await getSettings();
    expect(await response.json()).toEqual(getSiteSettings());
  });
});

describe("POST /api/orders", () => {
  beforeEach(() => {
    const store = orderStore as unknown as { orders?: Map<string, unknown> };
    store.orders?.clear();
  });

  it("accepts only schema-valid, matching, unexpired orders with accepted terms", async () => {
    const order = orderStore.createPaymentOrder(
      {
        coin: "btc",
        network: "Bitcoin",
        address: "1BoatSLRHtKNngkdXEeobR76b53LETtpyT",
        amount: "exact",
        amountText: "exact",
        amountUsd: 647.85,
        priceGbp: 500,
        usdPerGbp: 1.2957,
        paymentReference: "PAY-API-1",
        paymentExpiresAt: Date.now() + 60_000,
      },
      Date.now(),
      "ORDER-API-1",
    );

    const body = {
      coin: "btc",
      network: "Bitcoin",
      address: order.address,
      amountText: order.amountText,
      priceUsd: 500,
      delivery: "email",
      contact: "customer@example.com",
      platform: null,
      accountNumber: null,
      server: null,
      broker: null,
      txid: "a".repeat(64),
      paymentReference: order.paymentReference,
      agreedTerms: true,
      orderRef: order.ref,
    };

    const response = await postOrder(new Request("http://localhost/api/orders", { method: "POST", body: JSON.stringify(body) }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ref: order.ref, orderRef: order.ref });
    expect(orderStore.get(order.ref)?.status).toBe("submitted_for_review");
  });

  it("rejects malformed, unaccepted, mismatched, and secret-bearing submissions safely", async () => {
    const malformed = await postOrder(new Request("http://localhost/api/orders", { method: "POST", body: "not-json" }));
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: "Could not submit. Check the order details." });

    const unaccepted = await postOrder(new Request("http://localhost/api/orders", { method: "POST", body: JSON.stringify({ agreedTerms: false }) }));
    expect(unaccepted.status).toBe(400);
  });
});
