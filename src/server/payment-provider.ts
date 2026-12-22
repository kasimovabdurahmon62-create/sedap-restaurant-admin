import type { Currency, PaymentProvider } from "@/shared/types/domain";

export interface PaymentCheckoutRequest {
  restaurantId: string;
  orderId: string;
  amount: number;
  currency: Currency;
}

export interface PaymentCheckoutResult {
  provider: PaymentProvider;
  status: "COMPLETED" | "PENDING";
  externalReference?: string;
  redirectUrl?: string;
}

export interface PaymentProviderAdapter {
  readonly provider: PaymentProvider;
  readonly isLiveEnabled: boolean;
  createCheckout(input: PaymentCheckoutRequest): Promise<PaymentCheckoutResult>;
}

class InternalLedgerProvider implements PaymentProviderAdapter {
  readonly provider: PaymentProvider = "INTERNAL";
  readonly isLiveEnabled = true;

  async createCheckout(input: PaymentCheckoutRequest): Promise<PaymentCheckoutResult> {
    return {
      provider: this.provider,
      status: "COMPLETED",
      externalReference: `int_${input.orderId}`,
    };
  }
}

function createPlaceholderProvider(provider: Exclude<PaymentProvider, "INTERNAL">): PaymentProviderAdapter {
  return {
    provider,
    isLiveEnabled: false,
    async createCheckout(): Promise<PaymentCheckoutResult> {
      throw new Error(`${provider} gateway is reserved for v2 integration.`);
    },
  };
}

export const paymentProviders: Record<PaymentProvider, PaymentProviderAdapter> = {
  INTERNAL: new InternalLedgerProvider(),
  PAYME: createPlaceholderProvider("PAYME"),
  CLICK: createPlaceholderProvider("CLICK"),
  STRIPE: createPlaceholderProvider("STRIPE"),
};

export function listPaymentProviderCapabilities() {
  return Object.values(paymentProviders).map((adapter) => ({
    provider: adapter.provider,
    isLiveEnabled: adapter.isLiveEnabled,
  }));
}
