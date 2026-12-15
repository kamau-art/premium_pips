import { createHash, randomBytes } from "node:crypto";

export const LICENSE_KEY_PREFIX = "PP";
const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeLicenseKey(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function hashLicenseKey(code: string): string {
  return createHash("sha256").update(normalizeLicenseKey(code)).digest("hex");
}

export function generateLicenseKey(randomSource: (size: number) => Uint8Array = randomBytes): string {
  const bytes = randomSource(12);
  const characters = Array.from(bytes, (byte) => KEY_ALPHABET[byte % KEY_ALPHABET.length]);
  const groups = [0, 4, 8].map((start) => characters.slice(start, start + 4).join(""));
  return `${LICENSE_KEY_PREFIX}-${groups.join("-")}`;
}
