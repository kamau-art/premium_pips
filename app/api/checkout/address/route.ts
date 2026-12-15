import { z } from "zod";
import { createCheckoutPaymentOrder } from "@/lib/checkout-service";
import { findCheckoutOption } from "@/lib/checkout-options";
import { orderStore } from "@/lib/order-store";
import { getPaymentProvider } from "@/lib/payment-provider";
import { getUsdPerGbp } from "@/lib/payment-rate";
import { getSiteSettings } from "@/lib/settings-store";

const addressRequestSchema = z.object({ coin: z.string().min(1).max(32), network: z.string().min(1).max(100) });

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const input = addressRequestSchema.parse(body);
    const coin = input.coin.toLowerCase();
    if (!findCheckoutOption(coin, input.network)) throw new Error("Unsupported payment method");

    const usdPerGbp = await getUsdPerGbp();
    if (usdPerGbp === null) throw new Error("Exchange rate unavailable");
    const runtimeSettings = getSiteSettings();

    const order = await createCheckoutPaymentOrder(
      { coin, network: input.network },
      {
        provider: getPaymentProvider(),
        store: orderStore,
        priceGbp: runtimeSettings.price,
        usdPerGbp,
        holdMinutes: runtimeSettings.holdMinutes,
      },
    );

    return Response.json(order, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Unsupported payment method") return Response.json({ error: message }, { status: 400 });
    if (message === "Exchange rate unavailable") return Response.json({ error: message }, { status: 503 });
    if (message === "Payment provider is not configured") return Response.json({ error: message }, { status: 503 });
    return Response.json({ error: "Could not generate an address." }, { status: 500 });
  }
}
