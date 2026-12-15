import { checkoutOptions } from "@/lib/checkout-options";

export async function GET() {
  return Response.json({ options: checkoutOptions }, { headers: { "Cache-Control": "no-store" } });
}
