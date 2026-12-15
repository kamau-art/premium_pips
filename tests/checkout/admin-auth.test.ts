import { describe, expect, it } from "vitest";
import { isAdminRequest } from "@/lib/admin-auth";

describe("admin authorization", () => {
  it("accepts only the configured bearer token", () => {
    process.env.ADMIN_TOKEN = "test-admin-secret";
    expect(isAdminRequest(new Request("http://localhost", { headers: { authorization: "Bearer test-admin-secret" } }))).toBe(true);
    expect(isAdminRequest(new Request("http://localhost", { headers: { authorization: "Bearer wrong" } }))).toBe(false);
    expect(isAdminRequest(new Request("http://localhost"))).toBe(false);
  });

  it("fails closed when admin authentication is not configured", () => {
    delete process.env.ADMIN_TOKEN;
    expect(isAdminRequest(new Request("http://localhost", { headers: { authorization: "Bearer anything" } }))).toBe(false);
  });
});
