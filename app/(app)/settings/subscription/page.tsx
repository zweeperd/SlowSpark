"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Check } from "lucide-react";

const PLANS = [
  {
    tier: "WEEKLY",
    name: "Weekly",
    price: "€1.50",
    period: "/ week",
    features: ["Incognito Mode", "Unlimited likes", "See who liked you"],
    highlight: false,
  },
  {
    tier: "MONTHLY",
    name: "Monthly",
    price: "€5.00",
    period: "/ month",
    features: ["Incognito Mode", "Unlimited likes", "See who liked you", "Priority matching"],
    highlight: true,
  },
  {
    tier: "YEARLY",
    name: "Yearly",
    price: "€50.00",
    period: "/ year",
    features: ["Everything in Monthly", "Best value — save 17%", "Early access to new features"],
    highlight: false,
  },
] as const;

export default function SubscriptionPage() {
  const [loading, setLoading] = useState<string | null>(null);

  async function subscribe(tier: string) {
    setLoading(tier);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 pt-8 pb-12">
      <div className="text-center mb-8">
        <Crown className="text-amber-500 mx-auto mb-3" size={32} />
        <h1 className="text-2xl font-bold text-stone-900">Upgrade to Premium</h1>
        <p className="text-stone-500 text-sm mt-2">
          Unlock Incognito Mode and browse with full privacy.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {PLANS.map((plan) => (
          <Card
            key={plan.tier}
            className={plan.highlight ? "border-2 border-rose-400 shadow-md" : ""}
          >
            {plan.highlight && (
              <div className="bg-rose-500 text-white text-xs font-semibold text-center py-1.5 rounded-t-2xl -mt-px -mx-px">
                Most Popular
              </div>
            )}
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-bold text-stone-900 text-lg">{plan.name}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-stone-900">{plan.price}</span>
                    <span className="text-stone-500 text-sm">{plan.period}</span>
                  </div>
                </div>
              </div>
              <ul className="flex flex-col gap-2 mb-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-stone-700">
                    <Check size={14} className="text-green-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.highlight ? "default" : "outline"}
                className="w-full"
                onClick={() => subscribe(plan.tier)}
                disabled={loading === plan.tier}
              >
                {loading === plan.tier ? "Redirecting…" : `Get ${plan.name}`}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-stone-400 text-center mt-6">
        Payments are securely processed by Stripe. Cancel anytime.
      </p>
    </div>
  );
}
