import { z } from "zod";
import { licenseStore } from "@/lib/license-store";

const verifyRequestSchema = z.object({ code: z.string().trim().min(1).max(256) });

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const { code } = verifyRequestSchema.parse(body);
    return Response.json({ valid: licenseStore.verify(code) }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ valid: false }, { status: 400 });
  }
}
