import { randomUUID } from "node:crypto";
import { generateLicenseKey, hashLicenseKey } from "@/lib/license";
import { orderStore } from "@/lib/order-store";
import type { TradingPlatform } from "@/lib/checkout-session";

export type LicensedAccount = {
  platform: TradingPlatform;
  accountNumber: string;
  server?: string | null;
  broker?: string | null;
};

export type LicenseRecord = {
  id: string;
  orderRef: string;
  keyHash: string;
  status: "active" | "revoked";
  issuedAt: number;
  accounts: LicensedAccount[];
};

function cloneLicense(license: LicenseRecord): LicenseRecord {
  return { ...license, accounts: license.accounts.map((account) => ({ ...account })) };
}

function hasOwn(value: object, key: string): boolean { return Object.prototype.hasOwnProperty.call(value, key); }

function correctedAccount(existing: LicensedAccount | undefined, correction: LicensedAccount): LicensedAccount {
  const next: LicensedAccount = { platform: correction.platform, accountNumber: correction.accountNumber };
  if (hasOwn(correction, "server")) next.server = correction.server?.trim() || null;
  else if (existing?.server !== undefined) next.server = existing.server;
  if (hasOwn(correction, "broker")) next.broker = correction.broker?.trim() || null;
  else if (existing?.broker !== undefined) next.broker = existing.broker;
  return next;
}

function applyAccountCorrection(license: LicenseRecord, account: LicensedAccount, currentPlatform = account.platform): void {
  if (!/^\d+$/.test(account.accountNumber)) throw new Error("Account number must contain digits only");
  const index = license.accounts.findIndex((candidate) => candidate.platform === currentPlatform);
  const existing = index === -1 ? undefined : license.accounts[index];
  const replacement = correctedAccount(existing, account);
  if (license.accounts.some((candidate, candidateIndex) => candidateIndex !== index && candidate.platform === replacement.platform)) throw new Error("Account already bound for platform");
  if (index === -1) license.accounts.push(replacement);
  else license.accounts[index] = replacement;
}

export class MemoryLicenseStore {
  private licenses = new Map<string, LicenseRecord>();

  issueKey(orderRef: string, now = Date.now()): { key: string; license: LicenseRecord } {
    const order = orderStore.get(orderRef);
    if (!order) throw new Error("Order not found");
    if (order.status !== "payment_verified") {
      if (order.status === "key_issued" || order.status === "key_sent" || this.list().some((license) => license.orderRef === orderRef)) {
        throw new Error("Key already issued");
      }
      throw new Error("Payment is not verified");
    }
    if (this.list().some((license) => license.orderRef === orderRef)) throw new Error("Key already issued");

    let key = generateLicenseKey();
    while (this.licenses.has(hashLicenseKey(key))) key = generateLicenseKey();
    const license: LicenseRecord = { id: randomUUID(), orderRef, keyHash: hashLicenseKey(key), status: "active", issuedAt: now, accounts: [] };
    if (order.platform && order.accountNumber) {
      license.accounts.push({ platform: order.platform, accountNumber: order.accountNumber, server: order.server ?? undefined, broker: order.broker ?? undefined });
    }
    this.licenses.set(license.keyHash, license);
    orderStore.markKeyIssued(orderRef, now);
    return { key, license: cloneLicense(license) };
  }

  verify(code: string): boolean {
    const license = this.licenses.get(hashLicenseKey(code));
    return license?.status === "active";
  }

  findByKey(code: string): LicenseRecord | null {
    const license = this.licenses.get(hashLicenseKey(code));
    return license ? cloneLicense(license) : null;
  }

  findByOrderRef(orderRef: string): LicenseRecord | null {
    const candidates = this.list().filter((candidate) => candidate.orderRef === orderRef);
    const license = candidates.find((candidate) => candidate.status === "active") ?? candidates[candidates.length - 1];
    return license ? cloneLicense(license) : null;
  }

  findActiveByOrderRef(orderRef: string): LicenseRecord | null {
    const active = Array.from(this.licenses.values()).find((candidate) => candidate.orderRef === orderRef && candidate.status === "active");
    return active ? cloneLicense(active) : null;
  }

  list(): LicenseRecord[] {
    return Array.from(this.licenses.values()).map(cloneLicense);
  }

  revoke(code: string): LicenseRecord {
    const keyHash = hashLicenseKey(code);
    const license = this.licenses.get(keyHash);
    if (!license) throw new Error("License not found");
    license.status = "revoked";
    return cloneLicense(license);
  }

  revokeById(id: string): LicenseRecord {
    const license = Array.from(this.licenses.values()).find((candidate) => candidate.id === id);
    if (!license) throw new Error("License not found");
    license.status = "revoked";
    return cloneLicense(license);
  }

  revokeAllByOrderRef(orderRef: string): LicenseRecord[] {
    const revoked: LicenseRecord[] = [];
    for (const license of this.licenses.values()) {
      if (license.orderRef !== orderRef || license.status !== "active") continue;
      license.status = "revoked";
      revoked.push(cloneLicense(license));
    }
    return revoked;
  }

  reissue(orderRef: string, now = Date.now()): { key: string; license: LicenseRecord } {
    const previousCandidates = this.list().filter((candidate) => candidate.orderRef === orderRef);
    if (previousCandidates.length === 0) throw new Error("License not found");
    const previous = previousCandidates.find((candidate) => candidate.status === "active") ?? previousCandidates[previousCandidates.length - 1];
    for (const license of this.licenses.values()) {
      if (license.orderRef === orderRef) license.status = "revoked";
    }

    let key = generateLicenseKey();
    while (this.licenses.has(hashLicenseKey(key))) key = generateLicenseKey();
    const replacement: LicenseRecord = { id: randomUUID(), orderRef, keyHash: hashLicenseKey(key), status: "active", issuedAt: now, accounts: previous.accounts.map((account) => ({ ...account })) };
    this.licenses.set(replacement.keyHash, replacement);
    return { key, license: cloneLicense(replacement) };
  }

  addAccount(code: string, account: LicensedAccount): LicenseRecord {
    const keyHash = hashLicenseKey(code);
    const license = this.licenses.get(keyHash);
    if (!license || license.status !== "active") throw new Error("License not found");
    if (license.accounts.some((candidate) => candidate.platform === account.platform)) throw new Error("Account already bound for platform");
    if (!/^\d+$/.test(account.accountNumber)) throw new Error("Account number must contain digits only");
    license.accounts.push({ ...account });
    return cloneLicense(license);
  }

  correctAccount(code: string, account: LicensedAccount): LicenseRecord {
    const keyHash = hashLicenseKey(code);
    const license = this.licenses.get(keyHash);
    if (!license || license.status !== "active") throw new Error("License not found");
    applyAccountCorrection(license, account);
    return cloneLicense(license);
  }

  correctAccountByOrderRef(orderRef: string, account: LicensedAccount, currentPlatform = account.platform): LicenseRecord {
    const license = Array.from(this.licenses.values()).find((candidate) => candidate.orderRef === orderRef && candidate.status === "active");
    if (!license) throw new Error("Active license not found");
    applyAccountCorrection(license, account, currentPlatform);
    return cloneLicense(license);
  }
}

const globalForLicenses = globalThis as typeof globalThis & { __premiumPipsLicenseStore?: MemoryLicenseStore };
export const licenseStore = globalForLicenses.__premiumPipsLicenseStore ?? new MemoryLicenseStore();
globalForLicenses.__premiumPipsLicenseStore = licenseStore;
