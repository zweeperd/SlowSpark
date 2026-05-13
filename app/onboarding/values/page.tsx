"use client";

import { useRouter } from "next/navigation";
import { ValuesQuiz } from "@/components/onboarding/values-quiz";

export default function ValuesOnboardingPage() {
  const router = useRouter();

  async function handleComplete(data: unknown) {
    await fetch("/api/onboarding/values", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    router.push("/onboarding/phone");
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <div className="text-xs font-semibold text-rose-500 uppercase tracking-wider mb-2">Step 3 of 4</div>
        <h1 className="text-2xl font-bold text-stone-900">What matters most to you?</h1>
        <p className="text-stone-500 text-sm mt-1">
          Slide each value to reflect how important it is in your life. Be honest — this is what
          we use to find real compatibility.
        </p>
      </div>
      <ValuesQuiz onComplete={handleComplete} />
    </div>
  );
}
