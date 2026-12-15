import { describe, expect, it } from "vitest";
import {
  calculateUsdTotal,
  formatPaymentAmount,
  formatRateLine,
} from "@/lib/checkout-pricing";

describe("checkout pricing", () => {
  it("converts GBP into a rounded USD total", () => {
    expect(calculateUsdTotal(500, 1.2957)).toBe(647.85);
  });

  it("rejects invalid rates instead of inventing a conversion", () => {
    expect(calculateUsdTotal(500, 0)).toBeNull();
    expect(calculateUsdTotal(500, -1)).toBeNull();
    expect(calculateUsdTotal(500, Number.NaN)).toBeNull();
    expect(calculateUsdTotal(500, Number.POSITIVE_INFINITY)).toBeNull();
  });

  it("formats exact stablecoin payment amounts", () => {
    expect(formatPaymentAmount("usdt", 647.85)).toBe("647.85 USDT");
    expect(formatPaymentAmount("usdc", 647.85)).toBe("647.85 USDC");
  });

  it("formats volatile coin payment instructions", () => {
    expect(formatPaymentAmount("btc", 647.85)).toBe(
      "$647.85 worth of BTC",
    );
  });

  it("reports an unavailable rate", () => {
    expect(formatPaymentAmount("btc", null)).toBe("Rate unavailable");
  });

  it("formats the displayed exchange rate", () => {
    expect(formatRateLine(1.2957)).toBe("1 GBP = 1.2957 USD");
    expect(formatRateLine(null)).toBe("");
  });
});
