"use client";

import { useState } from "react";
import { MatchCard } from "@/components/matches/match-card";
import type { Profile, User } from "@prisma/client";

interface ScoredCandidate {
  user: User & { profile: Profile | null };
  score: number;
}

interface Props {
  candidates: ScoredCandidate[];
  currentUserId: string;
}

export function MatchesClient({ candidates, currentUserId }: Props) {
  const [queue, setQueue] = useState(candidates);
  const [matched, setMatched] = useState<string[]>([]);

  async function handleLike(userId: string) {
    const res = await fetch("/api/matches/like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId }),
    });
    const data = await res.json();
    if (data.mutualMatch) setMatched((m) => [...m, userId]);
    setQueue((q) => q.filter((c) => c.user.id !== userId));
  }

  async function handlePass(userId: string) {
    await fetch("/api/matches/pass", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUserId: userId }),
    });
    setQueue((q) => q.filter((c) => c.user.id !== userId));
  }

  const current = queue[0];

  if (matched.length > 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-6 p-6">
        <div className="text-6xl">💞</div>
        <h2 className="text-2xl font-bold text-stone-900 text-center">It&apos;s a match!</h2>
        <p className="text-stone-500 text-center">You both liked each other. Start a conversation!</p>
        <button
          className="bg-rose-500 text-white rounded-xl px-8 py-3 font-semibold hover:bg-rose-600 transition-colors"
          onClick={() => setMatched([])}
        >
          Keep discovering
        </button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6 text-center">
        <div className="text-5xl">✨</div>
        <h2 className="text-xl font-bold text-stone-900">You&apos;ve seen everyone for now</h2>
        <p className="text-stone-500 text-sm max-w-xs">
          New people join every day. Come back tomorrow or adjust your preferences.
        </p>
      </div>
    );
  }

  const profile = current.user.profile;
  if (!profile) return null;

  return (
    <div className="flex flex-col items-center justify-start min-h-screen pt-8 px-4">
      <div className="w-full max-w-sm mb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold text-stone-900">Discover</h1>
        <span className="text-sm text-stone-400">{queue.length} remaining</span>
      </div>
      <MatchCard
        profile={{
          id: current.user.id,
          displayName: profile.displayName,
          birthDate: profile.birthDate,
          bio: profile.bio,
          location: profile.location,
          occupation: profile.occupation,
          photos: profile.photos,
        }}
        score={current.score}
        onLike={handleLike}
        onPass={handlePass}
      />
    </div>
  );
}
