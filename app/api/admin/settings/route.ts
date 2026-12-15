import { z } from "zod";
import { adminUnauthorized, isAdminRequest } from "@/lib/admin-auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/settings-store";

const settingsUpdateSchema = z.object({
  price: z.number().positive().max(1_000_000).optional(),
  telegramUrl: z.string().trim().max(500).optional(),
  whatsappUrl: z.string().trim().max(500).optional(),
  holdMinutes: z.number().int().positive().max(1_440).optional(),
  androidUrl: z.string().trim().max(500).optional(),
});

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  return Response.json({ settings: getSiteSettings() });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return adminUnauthorized();
  try {
    const body: unknown = await request.json();
    const update = settingsUpdateSchema.parse(body);
    return Response.json({ settings: updateSiteSettings(update) });
  } catch {
    return Response.json({ error: "Could not update settings" }, { status: 400 });
  }
}
