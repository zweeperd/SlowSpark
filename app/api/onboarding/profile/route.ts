export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const profileSchema = z.object({
  displayName: z.string().min(2).max(50),
  birthDate: z.string().refine((d) => !isNaN(Date.parse(d))),
  gender: z.enum(["MALE", "FEMALE", "NON_BINARY", "OTHER"]),
  interestedIn: z.array(z.enum(["MALE", "FEMALE", "NON_BINARY", "OTHER"])).min(1),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  occupation: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = profileSchema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: data.error.flatten() }, { status: 400 });

  const { displayName, birthDate, gender, interestedIn, bio, location, occupation } = data.data;

  await prisma.profile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      displayName,
      birthDate: new Date(birthDate),
      gender,
      interestedIn,
      bio,
      location,
      occupation,
    },
    update: {
      displayName,
      birthDate: new Date(birthDate),
      gender,
      interestedIn,
      bio,
      location,
      occupation,
    },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { onboardingStep: "PERSONALITY" },
  });

  return NextResponse.json({ ok: true });
}
