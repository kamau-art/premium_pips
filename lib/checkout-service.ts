import { randomUUID } from "node:crypto";
import { calculateUsdTotal, LICENSE_PRICE_GBP } from "@/lib/checkout-pricing";
import { checkoutOptions, findCheckoutOption } from "@/lib/checkout-options";
import type { PaymentProvider } from "@/lib/payment-provider";
import type { CheckoutOrder, MemoryOrderStore } from "@/lib/order-store";

export type CreateCheckoutPaymentOrderInput = {
  coin: string;
  network: string;
};

export type CheckoutPaymentOrderResponse = CheckoutOrder & {
  orderRef: string;
  amountText: string;
  paymentUri: string | null;
  memo: string | null;
  expiresAt: number;
};

type OrderStore = Pick<MemoryOrderStore, "createPaymentOrder">;

export async function createCheckoutPaymentOrder(
  input: CreateCheckoutPaymentOrderInput,
  deps: {
    provider: PaymentProvider;
    store: OrderStore;
    priceGbp?: number;
    usdPerGbp: number;
    now?: number;
    holdMinutes?: number;
    orderRefFactory?: () => string;
    paymentReferenceFactory?: () => string;
  },
): Promise<CheckoutPaymentOrderResponse> {
  const option = findCheckoutOption(input.coin, input.network);
  if (!option || !checkoutOptions.some((candidate) => candidate.coin === option.coin)) {
    throw new Error("Unsupported payment method");
  }

  const priceGbp = deps.priceGbp ?? LICENSE_PRICE_GBP;
  const amountUsd = calculateUsdTotal(priceGbp, deps.usdPerGbp);
  if (amountUsd === null) throw new Error("Exchange rate unavailable");

  const now = deps.now ?? Date.now();
  const holdMinutes = deps.holdMinutes ?? 45;
  const orderRef = deps.orderRefFactory?.() ?? randomUUID();
  const paymentReference = deps.paymentReferenceFactory?.() ?? randomUUID();
  const expiresAt = now + holdMinutes * 60_000;

  const payment = await deps.provider.createPaymentOrder({
    orderRef,
    paymentReference,
    coin: option.coin,
    network: option.network,
    amountUsd,
    priceGbp,
    expiresAt,
  });

  if (!payment.address || !payment.amountText) throw new Error("Payment provider returned invalid instructions");

  const order = deps.store.createPaymentOrder(
    {
      coin: option.coin,
      network: option.network,
      address: payment.address,
      amount: payment.amountText,
      amountText: payment.amountText,
      amountUsd,
      priceGbp,
      usdPerGbp: deps.usdPerGbp,
      paymentReference: payment.paymentReference ?? paymentReference,
      paymentExpiresAt: payment.expiresAt ?? expiresAt,
    },
    now,
    orderRef,
  );

  return {
    ...order,
    orderRef: order.ref,
    amountText: order.amountText,
    paymentUri: payment.paymentUri ?? null,
    memo: payment.memo ?? null,
    expiresAt: order.paymentExpiresAt,
  };
}
