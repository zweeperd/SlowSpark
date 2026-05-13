"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Shield } from "lucide-react";

type Step = "enter" | "verify";

export default function PhoneOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("enter");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendCode() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/phone/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Failed to send code");
      } else {
        setStep("verify");
      }
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/phone/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Invalid code");
      } else {
        router.push("/matches");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="py-8">
      <div className="mb-8">
        <div className="text-xs font-semibold text-rose-500 uppercase tracking-wider mb-2">Step 4 of 4</div>
        <h1 className="text-2xl font-bold text-stone-900">Verify your phone number</h1>
        <p className="text-stone-500 text-sm mt-1">
          This prevents bots and keeps SlowSpark genuine. Your number is never shown to other users.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6 p-3 bg-green-50 rounded-xl">
          <Shield className="text-green-600 shrink-0" size={18} />
          <p className="text-xs text-green-700 font-medium">
            Your phone number is stored securely and never shared.
          </p>
        </div>

        {step === "enter" ? (
          <div className="flex flex-col gap-4">
            <Input
              label="Mobile number"
              type="tel"
              placeholder="+353 87 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={error}
            />
            <Button
              className="w-full"
              size="lg"
              onClick={sendCode}
              disabled={phone.length < 8 || loading}
            >
              {loading ? "Sending…" : "Send verification code"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-stone-600">
              We sent a 6-digit code to <strong>{phone}</strong>.
            </p>
            <Input
              label="Verification code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              error={error}
            />
            <Button
              className="w-full"
              size="lg"
              onClick={verifyCode}
              disabled={code.length !== 6 || loading}
            >
              {loading ? "Verifying…" : "Verify & Continue →"}
            </Button>
            <button
              type="button"
              onClick={() => { setStep("enter"); setError(""); }}
              className="text-xs text-stone-400 hover:text-stone-600 text-center"
            >
              Use a different number
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
