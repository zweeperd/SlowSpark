"use client";

import Image from "next/image";
import { Heart, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatAge } from "@/lib/utils";

interface MatchCardProps {
  profile: {
    id: string;
    displayName: string;
    birthDate: Date;
    bio: string | null;
    location: string | null;
    occupation: string | null;
    photos: string[];
  };
  score: number;
  onLike: (userId: string) => void;
  onPass: (userId: string) => void;
}

export function MatchCard({ profile, score, onLike, onPass }: MatchCardProps) {
  const age = formatAge(new Date(profile.birthDate));
  const photo = profile.photos[0];

  return (
    <div className="relative w-full max-w-sm mx-auto rounded-3xl overflow-hidden shadow-xl bg-white">
      {/* Photo */}
      <div className="relative h-[480px] w-full bg-stone-100">
        {photo ? (
          <Image src={photo} alt={profile.displayName} fill className="object-cover" />
        ) : (
          <div className="h-full flex items-center justify-center">
            <span className="text-6xl">💫</span>
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {/* Compatibility badge */}
        <div className="absolute top-4 right-4">
          <div className="bg-white/90 backdrop-blur rounded-full px-3 py-1.5 flex items-center gap-1.5">
            <Star size={14} className="text-amber-500 fill-amber-500" />
            <span className="text-sm font-bold text-stone-800">{score}% match</span>
          </div>
        </div>

        {/* Info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">
                {profile.displayName}, {age}
              </h2>
              {profile.occupation && (
                <p className="text-sm text-white/80 mt-0.5">{profile.occupation}</p>
              )}
              {profile.location && (
                <p className="text-sm text-white/70">{profile.location}</p>
              )}
            </div>
          </div>
          {profile.bio && (
            <p className="mt-3 text-sm text-white/90 line-clamp-2">{profile.bio}</p>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-center gap-6 p-5 bg-white">
        <Button
          variant="outline"
          size="icon"
          className="h-14 w-14 rounded-full border-2 border-stone-200 hover:border-rose-300"
          onClick={() => onPass(profile.id)}
          aria-label="Pass"
        >
          <X size={24} className="text-stone-400" />
        </Button>
        <Button
          size="icon"
          className="h-16 w-16 rounded-full bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-200"
          onClick={() => onLike(profile.id)}
          aria-label="Like"
        >
          <Heart size={28} className="fill-white text-white" />
        </Button>
      </div>
    </div>
  );
}
