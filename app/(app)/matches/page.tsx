import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeCompatibility } from "@/lib/matching";
import { MatchesClient } from "./matches-client";

export default async function MatchesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const me = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      personality: true,
      values: true,
      gatekeepingCriteria: true,
      sentLikes: { select: { receiverId: true } },
    },
  });

  if (!me?.onboardingDone) redirect("/onboarding/profile");

  // IDs already liked or rejected
  const seenIds = me.sentLikes.map((l) => l.receiverId);
  seenIds.push(me.id);

  const candidates = await prisma.user.findMany({
    where: {
      id: { notIn: seenIds },
      onboardingDone: true,
      phoneVerified: true,
      profile: {
        interestedIn: { has: me.profile?.gender },
        gender: { in: me.profile?.interestedIn ?? [] },
      },
      // Only show visible profiles (incognito users are hidden until they like first)
      incognitoMode: false,
    },
    include: { profile: true, personality: true, values: true },
    take: 20,
  });

  // Score each candidate
  const scored = candidates
    .map((c) => ({
      user: c,
      score: computeCompatibility(
        { personality: me.personality, values: me.values },
        { personality: c.personality, values: c.values }
      ),
    }))
    .filter((c) => {
      // Apply gatekeeping if enabled
      if (!me.gatekeepingEnabled || !me.gatekeepingCriteria) return true;
      const g = me.gatekeepingCriteria;
      if (g.minCompatibility && c.score < g.minCompatibility) return false;
      if (g.mustBeVerified && !c.user.phoneVerified) return false;
      if (g.mustHavePhoto && !c.user.profile?.photos.length) return false;
      return true;
    })
    .sort((a, b) => b.score - a.score);

  return <MatchesClient candidates={scored} currentUserId={me.id} />;
}
