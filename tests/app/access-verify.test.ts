import { describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/access/verify/route";
import { licenseStore } from "@/lib/license-store";

describe("POST /api/access/verify", () => {
  it("returns valid for an active key and rejects invalid keys without details", async () => {
    const verify = vi.spyOn(licenseStore, "verify").mockReturnValue(true);
    const response = await POST(new Request("http://localhost/api/access/verify", { method: "POST", body: JSON.stringify({ code: "PP-AAAA-BBBB-CCCC" }) }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ valid: true });
    expect(verify).toHaveBeenCalledWith("PP-AAAA-BBBB-CCCC");
    verify.mockRestore();

    const invalid = await POST(new Request("http://localhost/api/access/verify", { method: "POST", body: JSON.stringify({ code: "nope" }) }));
    expect(await invalid.json()).toEqual({ valid: false });
  });

  it("safely rejects malformed requests", async () => {
    const response = await POST(new Request("http://localhost/api/access/verify", { method: "POST", body: "not-json" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ valid: false });
  });
});
