import { z } from "zod";
import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";
import { licenseStore } from "@/lib/license-store";
import { orderStore } from "@/lib/order-store";
import { TRADING_PLATFORMS } from "@/lib/checkout-session";

const requiredAccountSchema = z.object({
  currentPlatform: z.enum(TRADING_PLATFORMS).optional(),
  platform: z.enum(TRADING_PLATFORMS),
  accountNumber: z.string().trim().regex(/^\d+$/).max(32),
  server: z.string().trim().max(160).nullable().optional(),
  broker: z.string().trim().max(160).nullable().optional(),
});

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("verify_payment") }),
  z.object({ action: z.literal("reject"), detail: z.string().max(500).optional() }),
  z.object({ action: z.literal("correct_account"), account: requiredAccountSchema }),
]);

export async function POST(request: Request, { params }: { params: Promise<{ ref: string }> }) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  const { ref } = await params;
  try {
    const body: unknown = await request.json();
    const input = actionSchema.parse(body);
    let order;
    if (input.action === "verify_payment") order = orderStore.verifyPayment(ref);
    else if (input.action === "reject") order = orderStore.rejectOrder(ref, input.detail);
    else {
      const existing = orderStore.get(ref);
      const currentPlatform = input.account.currentPlatform ?? existing?.platform ?? input.account.platform;
      const corrected = {
        platform: input.account.platform,
        accountNumber: input.account.accountNumber,
        server: input.account.server === undefined ? existing?.server ?? null : input.account.server,
        broker: input.account.broker === undefined ? existing?.broker ?? null : input.account.broker,
      };
      order = orderStore.correctAccount(ref, corrected);
      if (licenseStore.findActiveByOrderRef(ref)) licenseStore.correctAccountByOrderRef(ref, corrected, currentPlatform);
    }
    return Response.json({ order });
  } catch {
    return Response.json({ error: "Could not update order" }, { status: 400 });
  }
}
