let cachedRate: { value: number; expiresAt: number } | null = null;

export function parseUsdPerGbp(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export async function getUsdPerGbp(): Promise<number | null> {
  const configured = parseUsdPerGbp(process.env.USD_PER_GBP);
  if (configured !== null) return configured;
  if (cachedRate && cachedRate.expiresAt > Date.now()) return cachedRate.value;

  try {
    const response = await fetch("https://api.frankfurter.app/latest?from=GBP&to=USD", { cache: "no-store" });
    if (!response.ok) return null;
    const payload = (await response.json()) as { rates?: { USD?: unknown } };
    const value = parseUsdPerGbp(payload.rates?.USD);
    if (value !== null) cachedRate = { value, expiresAt: Date.now() + 5 * 60_000 };
    return value;
  } catch {
    return null;
  }
}
