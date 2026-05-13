"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const GENDERS = [
  { value: "MALE", label: "Man" },
  { value: "FEMALE", label: "Woman" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
];

export default function ProfileOnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    birthDate: "",
    gender: "",
    interestedIn: [] as string[],
    bio: "",
    location: "",
    occupation: "",
  });

  function toggleInterest(value: string) {
    setForm((f) => ({
      ...f,
      interestedIn: f.interestedIn.includes(value)
        ? f.interestedIn.filter((v) => v !== value)
        : [...f.interestedIn, value],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) router.push("/onboarding/personality");
    } finally {
      setLoading(false);
    }
  }

  const valid =
    form.displayName && form.birthDate && form.gender && form.interestedIn.length > 0;

  return (
    <div className="py-8">
      <div className="mb-8">
        <div className="text-xs font-semibold text-rose-500 uppercase tracking-wider mb-2">Step 1 of 4</div>
        <h1 className="text-2xl font-bold text-stone-900">Tell us about yourself</h1>
        <p className="text-stone-500 text-sm mt-1">This helps us find people who are looking for someone like you.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          label="Display name"
          placeholder="How should people know you?"
          value={form.displayName}
          onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
          required
        />

        <Input
          label="Date of birth"
          type="date"
          value={form.birthDate}
          onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))}
          required
        />

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-stone-700">I am a…</label>
          <div className="grid grid-cols-2 gap-2">
            {GENDERS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, gender: g.value }))}
                className={`rounded-xl border-2 py-3 text-sm font-medium transition-all
                  ${form.gender === g.value
                    ? "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-stone-100 text-stone-600 hover:border-rose-200"
                  }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-stone-700">Interested in…</label>
          <div className="grid grid-cols-2 gap-2">
            {GENDERS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => toggleInterest(g.value)}
                className={`rounded-xl border-2 py-3 text-sm font-medium transition-all
                  ${form.interestedIn.includes(g.value)
                    ? "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-stone-100 text-stone-600 hover:border-rose-200"
                  }`}
              >
                {g.label}s
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-stone-700">Bio (optional)</label>
          <textarea
            rows={3}
            placeholder="Share something honest about who you are..."
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent resize-none"
          />
        </div>

        <Input
          label="Location (optional)"
          placeholder="City, Country"
          value={form.location}
          onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
        />

        <Input
          label="Occupation (optional)"
          placeholder="What do you do?"
          value={form.occupation}
          onChange={(e) => setForm((f) => ({ ...f, occupation: e.target.value }))}
        />

        <Button type="submit" size="lg" className="w-full mt-2" disabled={!valid || loading}>
          {loading ? "Saving…" : "Continue →"}
        </Button>
      </form>
    </div>
  );
}
