export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  incognitoMode: z.boolean().optional(),
  gatekeepingEnabled: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  // Guard: incognito requires premium
  if (data.data.incognitoMode === true) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { subscriptionStatus: true },
    });
    if (user?.subscriptionStatus !== "ACTIVE") {
      return NextResponse.json({ error: "Premium required for Incognito Mode" }, { status: 403 });
    }
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: data.data,
  });

  return NextResponse.json({ ok: true });
}
