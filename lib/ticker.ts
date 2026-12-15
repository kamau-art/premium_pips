export const tickerSymbols = [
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
] as const;

export function formatTickerPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "--";
  if (value >= 1_000) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  return value.toLocaleString("en-US", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
}

export function formatTickerChange(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "--";
  const positive = value >= 0;
  return `${positive ? "+" : ""}${value.toFixed(2)}%`;
}
