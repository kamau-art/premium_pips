export const LICENSE_PRICE_GBP = 500;

const STABLECOINS = new Set(["usdt", "usdc"]);

export function calculateUsdTotal(
  priceGbp: number,
  usdPerGbp: number,
): number | null {
  if (
    !Number.isFinite(priceGbp) ||
    !Number.isFinite(usdPerGbp) ||
    priceGbp < 0 ||
    usdPerGbp <= 0
  ) {
    return null;
  }

  return Number((priceGbp * usdPerGbp).toFixed(2));
}

export function formatPaymentAmount(
  coin: string,
  usdTotal: number | null,
): string {
  if (usdTotal === null || !Number.isFinite(usdTotal)) {
    return "Rate unavailable";
  }

  const ticker = coin.toUpperCase();
  const total = usdTotal.toFixed(2);

  if (STABLECOINS.has(coin.toLowerCase())) {
    return `${total} ${ticker}`;
  }

  return `$${total} worth of ${ticker}`;
}

export function formatRateLine(usdPerGbp: number | null): string {
  if (usdPerGbp === null || !Number.isFinite(usdPerGbp) || usdPerGbp <= 0) {
    return "";
  }

  return `1 GBP = ${usdPerGbp.toFixed(4)} USD`;
}
