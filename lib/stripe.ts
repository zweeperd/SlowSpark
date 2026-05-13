import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2026-04-22.dahlia",
      typescript: true,
    });
  }
  return _stripe;
}

// Keep named export for backwards compat — evaluated lazily via getter
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as unknown as Record<string | symbol, unknown>)[prop];
  },
});

export const PLANS = {
  WEEKLY: {
    priceId: process.env.STRIPE_PRICE_WEEKLY!,
    label: "Weekly",
    price: "€1.50",
    interval: "week",
    tier: "WEEKLY",
  },
  MONTHLY: {
    priceId: process.env.STRIPE_PRICE_MONTHLY!,
    label: "Monthly",
    price: "€5.00",
    interval: "month",
    tier: "MONTHLY",
  },
  YEARLY: {
    priceId: process.env.STRIPE_PRICE_YEARLY!,
    label: "Yearly",
    price: "€50.00",
    interval: "year",
    tier: "YEARLY",
  },
} as const;
