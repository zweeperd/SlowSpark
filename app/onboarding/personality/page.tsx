"use client";

import { useRouter } from "next/navigation";
import { PersonalityQuiz } from "@/components/onboarding/personality-quiz";

export default function PersonalityOnboardingPage() {
  const router = useRouter();

  async function handleComplete(scores: Record<string, number>) {
    await fetch("/api/onboarding/personality", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(scores),
    });
    router.push("/onboarding/values");
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <div className="text-xs font-semibold text-rose-500 uppercase tracking-wider mb-2">Step 2 of 4</div>
        <h1 className="text-2xl font-bold text-stone-900">Your personality profile</h1>
        <p className="text-stone-500 text-sm mt-1">
          20 quick statements. Rate how much each describes you. There are no right or wrong answers.
        </p>
      </div>
      <PersonalityQuiz onComplete={handleComplete} />
    </div>
  );
}
