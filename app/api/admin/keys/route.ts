import { z } from "zod";
import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";
import { TRADING_PLATFORMS } from "@/lib/checkout-session";
import { sendKey } from "@/lib/key-delivery";
import { licenseStore } from "@/lib/license-store";
import { orderStore } from "@/lib/order-store";

const accountSchema = z.object({
  platform: z.enum(TRADING_PLATFORMS),
  accountNumber: z.string().trim().regex(/^\d+$/),
  server: z.string().trim().max(160).optional(),
  broker: z.string().trim().max(160).optional(),
});

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("issue"), orderRef: z.string().min(1).max(128) }),
  z.object({ action: z.literal("reissue"), orderRef: z.string().min(1).max(128) }),
  z.object({ action: z.literal("revoke"), key: z.string().trim().min(1).max(256) }),
  z.object({ action: z.literal("revoke_order"), orderRef: z.string().min(1).max(128) }),
  z.object({ action: z.literal("correct_account"), key: z.string().trim().min(1).max(256), account: accountSchema }),
]);

async function deliverOrderKey(orderRef: string, key: string, resetForReissue = false) {
  const order = orderStore.get(orderRef);
  if (!order) throw new Error("Order not found");
  if (resetForReissue) orderStore.resetKeyForReissue(orderRef);
  const delivery = await sendKey(order, key);
  if (delivery.sent) orderStore.markKeySent(orderRef);
  return delivery;
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  try {
    const body: unknown = await request.json();
    const input = actionSchema.parse(body);

    if (input.action === "revoke") {
      licenseStore.revoke(input.key);
      return Response.json({ revoked: true });
    }
    if (input.action === "revoke_order") {
      const revoked = licenseStore.revokeAllByOrderRef(input.orderRef);
      if (revoked.length === 0) throw new Error("No active license found");
      return Response.json({ revokedCount: revoked.length, licenses: revoked });
    }
    if (input.action === "correct_account") {
      return Response.json({ license: licenseStore.correctAccount(input.key, input.account) });
    }

    const issued = input.action === "issue" ? licenseStore.issueKey(input.orderRef) : licenseStore.reissue(input.orderRef);
    const delivery = await deliverOrderKey(input.orderRef, issued.key, input.action === "reissue");
    return Response.json({ key: issued.key, delivery, license: issued.license }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not update key" }, { status: 400 });
  }
}
