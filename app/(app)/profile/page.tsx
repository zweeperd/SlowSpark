import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getInitials, formatAge } from "@/lib/utils";
import Link from "next/link";
import { Settings } from "lucide-react";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true, personality: true, values: true },
  });

  if (!user?.profile) redirect("/onboarding/profile");

  const p = user.profile;
  const name = p.displayName;
  const age = formatAge(new Date(p.birthDate));

  const traits: [string, number][] = user.personality
    ? [
        ["Openness", user.personality.openness],
        ["Conscientiousness", user.personality.conscientiousness],
        ["Extraversion", user.personality.extraversion],
        ["Agreeableness", user.personality.agreeableness],
        ["Neuroticism", user.personality.neuroticism],
      ]
    : [];

  return (
    <div className="max-w-lg mx-auto px-4 pt-8 pb-12">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-900">My Profile</h1>
        <Link href="/settings">
          <Button variant="ghost" size="icon">
            <Settings size={20} />
          </Button>
        </Link>
      </div>

      {/* Avatar & basic info */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm mb-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.image ?? p.photos[0]} />
            <AvatarFallback className="text-2xl">{getInitials(name)}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-bold text-stone-900">{name}, {age}</h2>
            {p.occupation && <p className="text-sm text-stone-500">{p.occupation}</p>}
            {p.location && <p className="text-sm text-stone-400">{p.location}</p>}
            <div className="flex gap-2 mt-2">
              <Badge variant={user.phoneVerified ? "success" : "secondary"}>
                {user.phoneVerified ? "✓ Verified" : "Unverified"}
              </Badge>
              <Badge variant="secondary">{user.subscriptionTier}</Badge>
            </div>
          </div>
        </div>
        {p.bio && <p className="mt-4 text-sm text-stone-600 leading-relaxed">{p.bio}</p>}
      </div>

      {/* Personality snapshot */}
      {traits.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm mb-4">
          <h3 className="font-semibold text-stone-800 mb-4">Personality Profile</h3>
          <div className="flex flex-col gap-3">
            {traits.map(([label, score]) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-stone-600 font-medium">{label}</span>
                  <span className="text-stone-400">{Math.round(score)}%</span>
                </div>
                <div className="h-2 rounded-full bg-stone-100">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-rose-300 to-rose-500 transition-all"
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Values snapshot */}
      {user.values && (
        <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
          <h3 className="font-semibold text-stone-800 mb-3">Looking for</h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="default">{user.values.relationshipGoal.replace("_", " ")}</Badge>
            <Badge variant="secondary">Children: {user.values.wantsChildren}</Badge>
          </div>
        </div>
      )}
    </div>
  );
}
