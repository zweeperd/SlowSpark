"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";

const VALUE_FIELDS = [
  { key: "familyOriented", label: "Family & Relationships", emoji: "👨‍👩‍👧", description: "How central is family to your life vision?" },
  { key: "careerAmbitious", label: "Career & Ambition", emoji: "🚀", description: "How much does professional success drive you?" },
  { key: "adventurous", label: "Adventure & Travel", emoji: "🌍", description: "How important is exploring new places and experiences?" },
  { key: "spiritual", label: "Spirituality & Faith", emoji: "✨", description: "How much does spirituality guide your decisions?" },
  { key: "environmentallyConscious", label: "Environment & Sustainability", emoji: "🌿", description: "How important is living sustainably to you?" },
  { key: "communityFocused", label: "Community & Social Impact", emoji: "🤝", description: "How much do you prioritise giving back to your community?" },
  { key: "creativeExpressive", label: "Creativity & Expression", emoji: "🎨", description: "How central is creative expression to your identity?" },
  { key: "financialSecurity", label: "Financial Security", emoji: "💰", description: "How much does financial stability shape your choices?" },
  { key: "personalGrowth", label: "Personal Growth & Learning", emoji: "📚", description: "How committed are you to continuous self-improvement?" },
  { key: "socialJustice", label: "Social Justice & Equality", emoji: "⚖️", description: "How strongly do you advocate for fairness and equality?" },
] as const;

const WANTS_CHILDREN = [
  { value: "YES", label: "Yes, I want children" },
  { value: "NO", label: "No, I don't" },
  { value: "OPEN", label: "Open to it" },
  { value: "UNDECIDED", label: "Not sure yet" },
] as const;

const RELATIONSHIP_GOALS = [
  { value: "LONG_TERM", label: "Long-term relationship" },
  { value: "MARRIAGE", label: "Marriage" },
  { value: "CASUAL", label: "Casual dating" },
  { value: "FRIENDSHIP", label: "Friendship first" },
  { value: "UNSURE", label: "Still figuring it out" },
] as const;

type ValueKey = (typeof VALUE_FIELDS)[number]["key"];

interface ValuesData {
  values: Record<ValueKey, number>;
  wantsChildren: string;
  relationshipGoal: string;
}

interface ValuesQuizProps {
  onComplete: (data: ValuesData) => void;
}

const SLIDER_LABELS = ["Not important", "", "Neutral", "", "Core to me"];

export function ValuesQuiz({ onComplete }: ValuesQuizProps) {
  const [values, setValues] = useState<Record<ValueKey, number>>(() =>
    Object.fromEntries(VALUE_FIELDS.map((f) => [f.key, 3])) as Record<ValueKey, number>
  );
  const [wantsChildren, setWantsChildren] = useState<string>("UNDECIDED");
  const [relationshipGoal, setRelationshipGoal] = useState<string>("LONG_TERM");

  function handleSubmit() {
    onComplete({ values, wantsChildren, relationshipGoal });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {VALUE_FIELDS.map((field) => (
          <Card key={field.key}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start gap-3 mb-4">
                <span className="text-2xl">{field.emoji}</span>
                <div>
                  <p className="font-semibold text-stone-800">{field.label}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{field.description}</p>
                </div>
                <span className="ml-auto bg-rose-100 text-rose-700 text-sm font-bold rounded-full h-7 w-7 flex items-center justify-center shrink-0">
                  {values[field.key]}
                </span>
              </div>
              <Slider
                min={1}
                max={5}
                step={1}
                value={[values[field.key]]}
                onValueChange={([v]) => setValues((prev) => ({ ...prev, [field.key]: v }))}
              />
              <div className="flex justify-between mt-2">
                {SLIDER_LABELS.map((l, i) => (
                  <span key={i} className="text-xs text-stone-400 w-1/5 text-center">{l}</span>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h3 className="font-semibold text-stone-800 mb-3">Do you want children?</h3>
        <div className="grid grid-cols-2 gap-2">
          {WANTS_CHILDREN.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setWantsChildren(opt.value)}
              className={`rounded-xl border-2 p-3 text-sm font-medium transition-all
                ${wantsChildren === opt.value
                  ? "border-rose-500 bg-rose-50 text-rose-700"
                  : "border-stone-100 text-stone-600 hover:border-rose-200"
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-stone-800 mb-3">What are you looking for?</h3>
        <div className="flex flex-col gap-2">
          {RELATIONSHIP_GOALS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setRelationshipGoal(opt.value)}
              className={`rounded-xl border-2 p-3 text-sm font-medium text-left transition-all
                ${relationshipGoal === opt.value
                  ? "border-rose-500 bg-rose-50 text-rose-700"
                  : "border-stone-100 text-stone-600 hover:border-rose-200"
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Button size="lg" className="w-full" onClick={handleSubmit}>
        Save My Values →
      </Button>
    </div>
  );
}
