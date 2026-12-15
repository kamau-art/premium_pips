import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";
import { orderStore } from "@/lib/order-store";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  return Response.json({ orders: orderStore.list() }, { headers: { "Cache-Control": "no-store" } });
}
