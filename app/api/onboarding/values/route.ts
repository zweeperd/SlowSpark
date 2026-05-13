export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const score = z.number().int().min(1).max(5);

const schema = z.object({
  values: z.object({
    familyOriented: score,
    careerAmbitious: score,
    adventurous: score,
    spiritual: score,
    environmentallyConscious: score,
    communityFocused: score,
    creativeExpressive: score,
    financialSecurity: score,
    personalGrowth: score,
    socialJustice: score,
  }),
  wantsChildren: z.enum(["YES", "NO", "OPEN", "UNDECIDED"]),
  relationshipGoal: z.enum(["LONG_TERM", "MARRIAGE", "CASUAL", "FRIENDSHIP", "UNSURE"]),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.flatten() }, { status: 400 });

  const { values, wantsChildren, relationshipGoal } = data.data;

  await prisma.userValues.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, ...values, wantsChildren, relationshipGoal },
    update: { ...values, wantsChildren, relationshipGoal },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { onboardingStep: "PHONE" },
  });

  return NextResponse.json({ ok: true });
}
