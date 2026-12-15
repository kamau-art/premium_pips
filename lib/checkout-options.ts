export const checkoutOptions = [
  { coin: "btc", network: "Bitcoin" },
  { coin: "sol", network: "Solana" },
  { coin: "eth", network: "Ethereum" },
  { coin: "bnb", network: "BNB Smart Chain (BEP-20)" },
  { coin: "usdt", network: "Tron (TRC-20)" },
] as const;

export type CheckoutOption = (typeof checkoutOptions)[number];

export function findCheckoutOption(coin: string, network: string): CheckoutOption | null {
  const normalizedCoin = coin.toLowerCase();
  return checkoutOptions.find((option) => option.coin === normalizedCoin && option.network === network) ?? null;
}
