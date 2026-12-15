import { checkoutOrderSchema } from "@/lib/checkout-schema";
import { orderStore } from "@/lib/order-store";

const SUBMIT_ERROR = "Could not submit. Check the order details.";

export async function POST(request: Request) {
  try {
    const raw: unknown = await request.json();
    if (!raw || typeof raw !== "object" || (raw as { agreedTerms?: unknown }).agreedTerms !== true) {
      return Response.json({ error: SUBMIT_ERROR }, { status: 400 });
    }

    const record = raw as Record<string, unknown>;
    const coin = typeof record.coin === "string" ? record.coin.toLowerCase() : "";
    const network = typeof record.network === "string" ? record.network : "";
    const address = typeof record.address === "string" ? record.address : "";

    let orderRef = typeof record.orderRef === "string" ? record.orderRef : "";
    if (!orderRef && address) orderRef = orderStore.findByAddress(address, coin, network)?.ref ?? "";
    if (!orderRef) return Response.json({ error: SUBMIT_ERROR }, { status: 400 });

    const storedOrder = orderStore.get(orderRef);
    if (!storedOrder) return Response.json({ error: SUBMIT_ERROR }, { status: 400 });

    const input = checkoutOrderSchema.parse({
      ...record,
      coin,
      network,
      address,
      amountText: typeof record.amountText === "string" ? record.amountText : storedOrder.amountText,
      orderRef,
    });
    const order = orderStore.submitOrder(orderRef, input);
    return Response.json({ ref: order.ref, orderRef: order.ref, status: order.status }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: SUBMIT_ERROR }, { status: 400 });
  }
}
