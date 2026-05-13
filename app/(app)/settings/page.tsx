import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { gatekeepingCriteria: true },
  });
  if (!user) redirect("/login");

  return (
    <SettingsClient
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        subscriptionTier: user.subscriptionTier,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionEnd: user.subscriptionEnd?.toISOString() ?? null,
        incognitoMode: user.incognitoMode,
        gatekeepingEnabled: user.gatekeepingEnabled,
        gatekeepingCriteria: user.gatekeepingCriteria,
      }}
    />
  );
}
