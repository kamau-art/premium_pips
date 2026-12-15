export const siteConfig = {
  name: "Premium Pips",
  shortName: "Premium Pips",
  description:
    "Premium Pips is a redesigned automated scalping website with transparent checkout, clear risk disclosures, and verified feature listings.",
  priceGbp: 500,
  licenseName: "Lifetime license/access key",
  platforms: ["MetaTrader 4", "MetaTrader 5", "cTrader"],
  telegramUrl: process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "",
  whatsappUrl: "",
  holdMinutes: 45,
  androidUrl: process.env.NEXT_PUBLIC_ANDROID_URL ?? "",
} as const;
