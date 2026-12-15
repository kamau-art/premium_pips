import { describe, expect, it } from "vitest";
import { parseUsdPerGbp } from "@/lib/payment-rate";

describe("USD per GBP rate parsing", () => {
  it("accepts positive finite rates", () => {
    expect(parseUsdPerGbp(1.2957)).toBe(1.2957);
    expect(parseUsdPerGbp("1.2957")).toBe(1.2957);
  });

  it("rejects invalid, negative, zero, and infinite rates", () => {
    expect(parseUsdPerGbp("not-a-number")).toBeNull();
    expect(parseUsdPerGbp(0)).toBeNull();
    expect(parseUsdPerGbp(-1)).toBeNull();
    expect(parseUsdPerGbp(Number.POSITIVE_INFINITY)).toBeNull();
    expect(parseUsdPerGbp(null)).toBeNull();
  });
});
