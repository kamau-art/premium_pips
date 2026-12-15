import { getUsdPerGbp } from "@/lib/payment-rate";

export async function GET() {
  const usdPerGbp = await getUsdPerGbp();
  if (usdPerGbp === null) return Response.json({ error: "Exchange rate unavailable" }, { status: 503 });
  return Response.json({ usdPerGbp }, { headers: { "Cache-Control": "no-store" } });
}
