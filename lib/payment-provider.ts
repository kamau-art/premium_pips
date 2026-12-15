export type CreateProviderPaymentInput = {
  orderRef: string;
  paymentReference: string;
  coin: string;
  network: string;
  amountUsd: number;
  priceGbp: number;
  expiresAt: number;
};

export type ProviderPayment = {
  address: string;
  amountText: string;
  paymentUri?: string | null;
  memo?: string | null;
  expiresAt?: number | null;
  paymentReference?: string | null;
};

export interface PaymentProvider {
  createPaymentOrder(input: CreateProviderPaymentInput): Promise<ProviderPayment>;
}

export class UnconfiguredPaymentProvider implements PaymentProvider {
  async createPaymentOrder(_input: CreateProviderPaymentInput): Promise<ProviderPayment> {
    void _input;
    throw new Error("Payment provider is not configured");
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new UnconfiguredPaymentProvider();
}
