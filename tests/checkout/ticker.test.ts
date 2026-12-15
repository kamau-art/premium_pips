import { describe, expect, it } from "vitest";
import { formatTickerChange, formatTickerPrice, tickerSymbols } from "@/lib/ticker";

describe("ticker formatting", () => {
  it("formats null, large, standard, small, and invalid prices", () => {
    expect(formatTickerPrice(null)).toBe("--");
    expect(formatTickerPrice(1234.5)).toBe("1,234.50");
    expect(formatTickerPrice(1.23456)).toBe("1.2346");
    expect(formatTickerPrice(0.123456)).toBe("0.12346");
    expect(formatTickerPrice(Number.NaN)).toBe("--");
  });

  it("formats signed 24-hour percentage changes", () => {
    expect(formatTickerChange(null)).toBe("--");
    expect(formatTickerChange(1.234)).toBe("+1.23%");
    expect(formatTickerChange(-1.234)).toBe("-1.23%");
    expect(formatTickerChange(0)).toBe("+0.00%");
  });

  it("includes every original instrument", () => {
    expect(tickerSymbols).toEqual([
      { label: "BTC/USD", symbol: "BTCUSDT" },
      { label: "ETH/USD", symbol: "ETHUSDT" },
      { label: "XAU/USD*", symbol: "PAXGUSDT" },
      { label: "SOL/USD", symbol: "SOLUSDT" },
      { label: "BNB/USD", symbol: "BNBUSDT" },
      { label: "XRP/USD", symbol: "XRPUSDT" },
      { label: "DOGE/USD", symbol: "DOGEUSDT" },
      { label: "ADA/USD", symbol: "ADAUSDT" },
      { label: "AVAX/USD", symbol: "AVAXUSDT" },
      { label: "LINK/USD", symbol: "LINKUSDT" },
      { label: "LTC/USD", symbol: "LTCUSDT" },
      { label: "TRX/USD", symbol: "TRXUSDT" },
    ]);
  });
});
