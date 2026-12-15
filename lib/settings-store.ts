import { LICENSE_PRICE_GBP } from "@/lib/checkout-pricing";
import { siteConfig } from "@/lib/site-config";

export type SiteSettings = {
  price: number;
  telegramUrl: string;
  whatsappUrl: string;
  holdMinutes: number;
  androidUrl: string;
};

let settings: SiteSettings = {
  price: LICENSE_PRICE_GBP || siteConfig.priceGbp,
  telegramUrl: siteConfig.telegramUrl,
  whatsappUrl: "",
  holdMinutes: siteConfig.holdMinutes,
  androidUrl: siteConfig.androidUrl,
};

export function getSiteSettings(): SiteSettings {
  return { ...settings };
}

export function updateSiteSettings(update: Partial<SiteSettings>): SiteSettings {
  settings = { ...settings, ...update };
  return getSiteSettings();
}
