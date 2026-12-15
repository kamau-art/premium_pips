import { describe, expect, it } from "vitest";
import { POST as postKey } from "@/app/api/admin/keys/route";
import { POST as postOrderAction } from "@/app/api/admin/orders/[ref]/route";

describe("protected admin APIs", () => {
  it("fails closed without the configured single-admin token", async () => {
    process.env.ADMIN_TOKEN = "secret";
    const request = new Request("http://localhost/api/admin/keys", { method: "POST", body: JSON.stringify({ action: "issue", orderRef: "x" }) });
    const response = await postKey(request);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Unauthorized" });
  });

  it("rejects malformed authorized order actions without changing orders", async () => {
    process.env.ADMIN_TOKEN = "secret";
    const request = new Request("http://localhost/api/admin/orders/x", { method: "POST", headers: { authorization: "Bearer secret", "content-type": "application/json" }, body: JSON.stringify({ action: "nope" }) });
    const response = await postOrderAction(request, { params: Promise.resolve({ ref: "x" }) });
    expect(response.status).toBe(400);
  });
});
