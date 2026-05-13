"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// 20-item mini Big Five inventory (TIPI-style, validated short form)
export const BIG_FIVE_QUESTIONS = [
  { id: 1, text: "I see myself as someone who is curious about many different things.", trait: "openness", reverse: false },
  { id: 2, text: "I see myself as someone who does a thorough job.", trait: "conscientiousness", reverse: false },
  { id: 3, text: "I see myself as someone who is outgoing and sociable.", trait: "extraversion", reverse: false },
  { id: 4, text: "I see myself as someone who is generally trusting.", trait: "agreeableness", reverse: false },
  { id: 5, text: "I see myself as someone who remains calm in tense situations.", trait: "neuroticism", reverse: true },
  { id: 6, text: "I see myself as someone who has an active imagination.", trait: "openness", reverse: false },
  { id: 7, text: "I see myself as someone who can be somewhat careless.", trait: "conscientiousness", reverse: true },
  { id: 8, text: "I see myself as someone who is reserved.", trait: "extraversion", reverse: true },
  { id: 9, text: "I see myself as someone who can be cold and aloof.", trait: "agreeableness", reverse: true },
  { id: 10, text: "I see myself as someone who gets nervous easily.", trait: "neuroticism", reverse: false },
  { id: 11, text: "I see myself as someone who values artistic experiences.", trait: "openness", reverse: false },
  { id: 12, text: "I see myself as someone who is reliable and can always be counted on.", trait: "conscientiousness", reverse: false },
  { id: 13, text: "I see myself as someone who is full of energy.", trait: "extraversion", reverse: false },
  { id: 14, text: "I see myself as someone who is helpful and unselfish.", trait: "agreeableness", reverse: false },
  { id: 15, text: "I see myself as someone who worries a lot.", trait: "neuroticism", reverse: false },
  { id: 16, text: "I see myself as someone who is inventive.", trait: "openness", reverse: false },
  { id: 17, text: "I see myself as someone who tends to be disorganised.", trait: "conscientiousness", reverse: true },
  { id: 18, text: "I see myself as someone who is talkative.", trait: "extraversion", reverse: false },
  { id: 19, text: "I see myself as someone who sometimes rude to others.", trait: "agreeableness", reverse: true },
  { id: 20, text: "I see myself as someone who is emotionally stable.", trait: "neuroticism", reverse: true },
] as const;

const SCALE = [
  { value: 1, label: "Strongly\nDisagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly\nAgree" },
];

type Trait = "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "neuroticism";

function computeScores(answers: Record<number, number>) {
  const traitSums: Record<Trait, number[]> = {
    openness: [], conscientiousness: [], extraversion: [],
    agreeableness: [], neuroticism: [],
  };
  for (const q of BIG_FIVE_QUESTIONS) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    const score = q.reverse ? 6 - raw : raw;
    traitSums[q.trait as Trait].push(score);
  }
  const result: Record<Trait, number> = {} as Record<Trait, number>;
  for (const trait of Object.keys(traitSums) as Trait[]) {
    const arr = traitSums[trait];
    result[trait] = arr.length ? Math.round(((arr.reduce((a, b) => a + b, 0) / arr.length - 1) / 4) * 100) : 50;
  }
  return result;
}

interface PersonalityQuizProps {
  onComplete: (scores: Record<Trait, number>) => void;
}

export function PersonalityQuiz({ onComplete }: PersonalityQuizProps) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const question = BIG_FIVE_QUESTIONS[current];
  const progress = ((current) / BIG_FIVE_QUESTIONS.length) * 100;
  const selected = answers[question.id];

  function handleAnswer(value: number) {
    const next = { ...answers, [question.id]: value };
    setAnswers(next);
    if (current < BIG_FIVE_QUESTIONS.length - 1) {
      setTimeout(() => setCurrent((c) => c + 1), 200);
    } else {
      onComplete(computeScores(next));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex justify-between text-xs text-stone-500 mb-2">
          <span>Question {current + 1} of {BIG_FIVE_QUESTIONS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg leading-snug">{question.text}</CardTitle>
          <CardDescription>Rate how well this describes you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between gap-2">
            {SCALE.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleAnswer(value)}
                className={`flex-1 flex flex-col items-center gap-2 rounded-xl py-3 px-1 border-2 transition-all text-xs font-medium
                  ${selected === value
                    ? "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-stone-100 hover:border-rose-200 text-stone-500"
                  }`}
              >
                <span className="text-lg font-bold">{value}</span>
                <span className="text-center leading-tight whitespace-pre-line">{label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {current > 0 && (
        <Button variant="ghost" size="sm" onClick={() => setCurrent((c) => c - 1)}>
          ← Back
        </Button>
      )}
    </div>
  );
}
