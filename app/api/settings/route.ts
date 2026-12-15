import { getSiteSettings } from "@/lib/settings-store";

export async function GET(request?: Request) {
  const requestedCacheMode = request?.headers.get("cache-control") ?? null;
  void requestedCacheMode;
  return Response.json(getSiteSettings(), { headers: { "Cache-Control": "no-store" } });
}
