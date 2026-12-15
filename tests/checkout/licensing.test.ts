import { describe, expect, it } from "vitest";
import { generateLicenseKey, hashLicenseKey, normalizeLicenseKey } from "@/lib/license";
import { MemoryLicenseStore } from "@/lib/license-store";
import { orderStore } from "@/lib/order-store";

describe("license keys", () => {
  it("generates secure PP-XXXX-XXXX-XXXX keys", () => {
    const keys = Array.from({ length: 100 }, () => generateLicenseKey());
    for (const key of keys) expect(key).toMatch(/^PP-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("normalizes and hashes keys without retaining plaintext", () => {
    const key = "PP-ABCD-EFGH-JKLM";
    expect(normalizeLicenseKey(" pp-abcd-efgh-jklm ")).toBe(key);
    expect(hashLicenseKey(" pp-abcd-efgh-jklm ")).toBe(hashLicenseKey(key));
    expect(hashLicenseKey(key)).not.toContain("ABCD");
    expect(hashLicenseKey(key)).toMatch(/^[a-f0-9]{64}$/);
  });
});

function createVerifiedOrder(ref: string) {
  orderStore.createPaymentOrder(
    { coin: "btc", network: "Bitcoin", address: `address-${ref}`, amount: "x", amountText: "x", amountUsd: 1, priceGbp: 1, usdPerGbp: 1, paymentReference: `pay-${ref}`, paymentExpiresAt: Date.now() + 60_000 },
    Date.now(),
    ref,
  );
  orderStore.submitOrder(ref, {
    coin: "btc", network: "Bitcoin", address: `address-${ref}`, amountText: "x", delivery: "email", contact: "a@example.com", txid: hashLicenseKey(ref), paymentReference: `pay-${ref}`, agreedTerms: true, orderRef: ref,
  });
  orderStore.verifyPayment(ref);
}

describe("license store", () => {
  it("issues one key per order and verifies only active keys", () => {
    const ref = `LICENSE-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    const issued = store.issueKey(ref);

    expect(issued.key).toMatch(/^PP-/);
    expect(issued.license.keyHash).toBe(hashLicenseKey(issued.key));
    expect(issued.license.keyHash).not.toBe(issued.key);
    expect(store.verify(issued.key)).toBe(true);
    expect(store.verify("PP-AAAA-AAAA-AAAA")).toBe(false);
    expect(() => store.issueKey(ref)).toThrow("Key already issued");
    expect(orderStore.get(ref)?.status).toBe("key_issued");
  });

  it("revokes and reissues without leaving the old key valid", () => {
    const ref = `REISSUE-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    const first = store.issueKey(ref);
    const second = store.reissue(ref);

    expect(second.key).not.toBe(first.key);
    expect(store.verify(first.key)).toBe(false);
    expect(store.verify(second.key)).toBe(true);
    expect(store.list().filter((license) => license.orderRef === ref)).toHaveLength(2);
  });

  it("revokes the active replacement after reissue, not just historical revoked keys", () => {
    const ref = `REISSUE-REVOKE-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    const first = store.issueKey(ref);
    const second = store.reissue(ref);

    expect(store.findActiveByOrderRef(ref)?.id).toBe(second.license.id);
    const revoked = store.revokeAllByOrderRef(ref);
    expect(revoked.map((license) => license.id)).toEqual([second.license.id]);
    expect(store.verify(first.key)).toBe(false);
    expect(store.verify(second.key)).toBe(false);
    expect(store.findActiveByOrderRef(ref)).toBeNull();
    expect(store.revokeAllByOrderRef(ref)).toEqual([]);
  });

  it("allows only one account per platform and corrects existing accounts", () => {
    const ref = `ACCOUNTS-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    const { key } = store.issueKey(ref);

    store.addAccount(key, { platform: "MetaTrader 4", accountNumber: "1", server: "MT4-Live" });
    store.addAccount(key, { platform: "MetaTrader 5", accountNumber: "2", server: "MT5-Live" });
    store.addAccount(key, { platform: "cTrader", accountNumber: "3", server: "cTrader-Live" });
    expect(() => store.addAccount(key, { platform: "MetaTrader 4", accountNumber: "4", server: "Other" })).toThrow("Account already bound for platform");

    store.correctAccount(key, { platform: "MetaTrader 4", accountNumber: "4", server: "Corrected" });
    const license = store.findByKey(key);
    expect(license?.accounts.find((account) => account.platform === "MetaTrader 4")?.accountNumber).toBe("4");
    expect(license?.accounts).toHaveLength(3);
  });

  it("preserves omitted fields, supports explicit clearing, syncs order + license, and rejects platform conflicts", () => {
    const ref = `CORRECT-ACCOUNTS-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    const { key } = store.issueKey(ref);
    store.addAccount(key, { platform: "MetaTrader 4", accountNumber: "1", server: "MT4-Live", broker: "Broker A" });
    store.addAccount(key, { platform: "MetaTrader 5", accountNumber: "2", server: "MT5-Live" });

    store.correctAccount(key, { platform: "MetaTrader 4", accountNumber: "3" });
    let account = store.findByKey(key)?.accounts.find((candidate) => candidate.platform === "MetaTrader 4");
    expect(account).toMatchObject({ accountNumber: "3", server: "MT4-Live", broker: "Broker A" });

    store.correctAccount(key, { platform: "MetaTrader 4", accountNumber: "3", server: null, broker: "" });
    account = store.findByKey(key)?.accounts.find((candidate) => candidate.platform === "MetaTrader 4");
    expect(account?.server).toBeNull();
    expect(account?.broker).toBeNull();
    expect(() => store.correctAccountByOrderRef(ref, { platform: "MetaTrader 5", accountNumber: "3" }, "MetaTrader 4")).toThrow("Account already bound for platform");
  });

  it("corrects active licenses by order without requiring raw key retention", () => {
    const ref = `CORRECT-BY-ORDER-${Math.random()}`;
    createVerifiedOrder(ref);
    const store = new MemoryLicenseStore();
    store.issueKey(ref);
    const license = store.correctAccountByOrderRef(ref, { platform: "MetaTrader 4", accountNumber: "123", server: "Live", broker: "Broker" });
    expect(license.accounts).toEqual([{ platform: "MetaTrader 4", accountNumber: "123", server: "Live", broker: "Broker" }]);
  });
});
