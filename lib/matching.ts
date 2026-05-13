import type { PersonalityResult, UserValues } from "@prisma/client";

// ─── Big Five Compatibility ───────────────────────────────────────────────────
// Research basis: high similarity in Openness, Conscientiousness, Agreeableness
// predicts long-term satisfaction. Complementarity in Extraversion is tolerable.
// Neuroticism similarity matters: both low = best, both high = volatile.

export function bigFiveScore(
  a: PersonalityResult,
  b: PersonalityResult
): number {
  const weights = {
    openness: 0.25,
    conscientiousness: 0.25,
    agreeableness: 0.20,
    extraversion: 0.10,
    neuroticism: 0.20,
  };

  const diff = (x: number, y: number) => Math.abs(x - y) / 100; // 0-1

  // For neuroticism: penalise if both are high; reward if both are low
  const neuroScore = () => {
    const avgNeuro = (a.neuroticism + b.neuroticism) / 2;
    const similarity = 1 - diff(a.neuroticism, b.neuroticism);
    // If both are low (<40) boost, if both are high (>60) reduce
    const levelPenalty = avgNeuro > 60 ? 0.3 : avgNeuro < 40 ? 0.1 : 0;
    return Math.max(0, similarity - levelPenalty);
  };

  const scores = {
    openness: 1 - diff(a.openness, b.openness),
    conscientiousness: 1 - diff(a.conscientiousness, b.conscientiousness),
    agreeableness: 1 - diff(a.agreeableness, b.agreeableness),
    extraversion: 1 - diff(a.extraversion, b.extraversion),
    neuroticism: neuroScore(),
  };

  return (
    scores.openness * weights.openness +
    scores.conscientiousness * weights.conscientiousness +
    scores.agreeableness * weights.agreeableness +
    scores.extraversion * weights.extraversion +
    scores.neuroticism * weights.neuroticism
  );
}

// ─── Values Alignment ─────────────────────────────────────────────────────────

const VALUE_KEYS: (keyof Omit<
  UserValues,
  "id" | "userId" | "wantsChildren" | "relationshipGoal" | "createdAt" | "updatedAt"
>)[] = [
  "familyOriented",
  "careerAmbitious",
  "adventurous",
  "spiritual",
  "environmentallyConscious",
  "communityFocused",
  "creativeExpressive",
  "financialSecurity",
  "personalGrowth",
  "socialJustice",
];

export function valuesScore(a: UserValues, b: UserValues): number {
  // Cosine similarity on value vectors for continuous alignment
  let dot = 0, magA = 0, magB = 0;
  for (const key of VALUE_KEYS) {
    const va = a[key] as number;
    const vb = b[key] as number;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  const cosine = dot / (Math.sqrt(magA) * Math.sqrt(magB));

  // Hard check: relationship goal + children must be compatible
  const goalMatch =
    a.relationshipGoal === b.relationshipGoal ||
    (a.relationshipGoal === "LONG_TERM" && b.relationshipGoal === "MARRIAGE") ||
    (a.relationshipGoal === "MARRIAGE" && b.relationshipGoal === "LONG_TERM")
      ? 1
      : 0.5;

  const childMatch =
    a.wantsChildren === b.wantsChildren ||
    a.wantsChildren === "OPEN" ||
    b.wantsChildren === "OPEN" ||
    a.wantsChildren === "UNDECIDED" ||
    b.wantsChildren === "UNDECIDED"
      ? 1
      : 0.3;

  return cosine * 0.6 + goalMatch * 0.2 + childMatch * 0.2;
}

// ─── Overall Compatibility Score (0-100) ─────────────────────────────────────

export function computeCompatibility(
  a: { personality: PersonalityResult | null; values: UserValues | null },
  b: { personality: PersonalityResult | null; values: UserValues | null }
): number {
  if (!a.personality || !b.personality || !a.values || !b.values) return 50;

  const personality = bigFiveScore(a.personality, b.personality); // 0-1
  const values = valuesScore(a.values, b.values);                 // 0-1

  // 60% personality, 40% values
  const raw = personality * 0.60 + values * 0.40;
  return Math.round(raw * 100);
}

// ─── Icebreakers ─────────────────────────────────────────────────────────────

export function generateIcebreakers(
  a: UserValues | null,
  b: UserValues | null
): string[] {
  const icebreakers: string[] = [
    "What does your ideal Sunday morning look like?",
    "What's one thing you've always wanted to learn but never got around to?",
    "What's your most underrated life skill?",
  ];

  if (!a || !b) return icebreakers;

  if (Math.abs(a.adventurous - b.adventurous) < 2)
    icebreakers.unshift("You both seem adventurous — what's the best trip you've ever taken?");

  if (Math.abs(a.creativeExpressive - b.creativeExpressive) < 2)
    icebreakers.unshift("What creative outlet do you use when you need to recharge?");

  if (a.familyOriented >= 4 && b.familyOriented >= 4)
    icebreakers.unshift("Family clearly matters to both of you — what's a family tradition you love?");

  if (a.spiritual >= 4 && b.spiritual >= 4)
    icebreakers.unshift("Spirituality seems important to you both — what does it mean to you in daily life?");

  return icebreakers.slice(0, 5);
}
