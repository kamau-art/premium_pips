import { describe, expect, it } from "vitest";
import { formatKeyDeliveryMessage, sendKey } from "@/lib/key-delivery";
import type { CheckoutOrder } from "@/lib/order-store";

describe("key delivery", () => {
  it("formats the original-style key delivery message", () => {
    const message = formatKeyDeliveryMessage("PP-AAAA-BBBB-CCCC");
    expect(message).toContain("Your lifetime license/access key is ready");
    expect(message).toContain("PP-AAAA-BBBB-CCCC");
    expect(message).toContain("Sign in to the app and paste the key into Licence/Access code.");
  });

  it("returns a safe not-configured result instead of pretending key delivery succeeded", async () => {
    const order = { delivery: "email", contact: "customer@example.com", ref: "ORDER-1" } as CheckoutOrder;
    const result = await sendKey(order, "PP-AAAA-BBBB-CCCC");
    expect(result).toEqual({ sent: false, channel: "email", reason: "not-configured" });
  });
});
