# Content Refresh — Design

**Date:** 2026-12-15
**Status:** Approved (headings + price + broker + WhatsApp)

## Intent

The site was modelled on pulsetradee.com and still uses its headings verbatim.
Refresh every heading so the copy is clearly our own, change the license price to
£400, add **SBM** to the broker list, and add a WhatsApp support placeholder
alongside the existing Telegram support.

## Approved headings

### Homepage

| Section | New copy |
|---|---|
| Hero kicker | `24/5 automated execution · MT4 · MT5 · cTrader` |
| Hero H1 | **Read the turn. Let the engine act.** |
| Execution kicker / H2 | `Execution Cycle` / **One reversal, start to finish.** |
| Cycle step titles | Signal forms · Order fires · Position closes · Engine resets |
| How-it-works kicker / H2 | `Launch Sequence` / **From install to live in four steps.** |
| Step titles | Install the app · Unlock your lifetime key · Connect your broker · Tune and go live |
| Features kicker / H2 | `Core Strengths` / **Engineered for the micro-turn.** |
| Feature card titles | Turn Recognition · Second-by-Second Execution · Per-Order Guardrails · Adaptive Scoring · Complete Trade Ledger · One Key, Every Platform |
| Lifecycle kicker / H2 | `Anatomy of a Trade` / **Six stages, one repeatable loop.** |
| Phase titles | Watch · Recognize · Open · Guard · Close · Reset |
| Pricing kicker / H2 | `Simple Pricing` / **Pay once. Trade for life.** |
| Plan card | **Lifetime Engine** — "Every feature unlocked, one payment." |
| Downloads kicker / H2 | `Downloads` / **Try it first. Pay only for live access.** |

### Secondary pages

- Sign-in guide kicker `Setup Guide`; H1 **Seven steps to a connected account.**
- Settings kicker `Configuration`; H1 **Set up the engine on the Bot page.**;
  H2s `Engine controls`, `Sizing, timing and levels`, `Instrument selection`.
- Terms kicker `Legal`; H1 **License, privacy, refunds and risk.**;
  H2s `License terms`, `Privacy practices`, `Risk notice`.
- Checkout H1s: **Pick your payment method.**, **Where should we send your key?**,
  **Complete your payment**, **Submit your transaction ID**, **Payment under review**;
  H2s `Create a payment address`, `Delivery method`.
- Admin H1 **Order review and key management.**

## Price

Set `£400` in both `LICENSE_PRICE_GBP` (`lib/checkout-pricing.ts`) and
`priceGbp` (`lib/site-config.ts`). Currency stays GBP.

## Broker

Add `"SBM"` to the `brokers` array in `lib/broker-data.ts`, alphabetically after
`"Saxo"`. No fixed server list; the sign-in combobox already accepts a custom
server name.

## WhatsApp

- `whatsappUrl` already exists in `lib/site-config.ts` and the settings API.
  Default it from `NEXT_PUBLIC_WHATSAPP_URL ?? ""`.
- Render it in the footer and in the post-verification contact panel of
  `components/sign-in-dialog.tsx`, next to Telegram.
- When unset, show `WhatsApp support — link pending` (same pattern as Telegram).
- It is a support contact, not a key-delivery channel.

## Non-goals

- No body-paragraph rewrites; headings and the two pricing strings only.
- WhatsApp is not added to the checkout delivery-channel options.
- No change to checkout logic, order flow, or payment providers.

## Tests to update

- `tests/app/home.test.tsx` — every homepage H1/H2/feature/phase string.
- `tests/app/guides-and-terms.test.tsx` — guide, settings, and terms headings.
- `tests/components/checkout-wizard.test.tsx` — checkout H1.
- `e2e/site.spec.ts` — homepage H1, checkout H1, settings H1.
