export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeCompatibility } from "@/lib/matching";
import { z } from "zod";

const schema = z.object({ targetUserId: z.string() });

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const { targetUserId } = data.data;
  const senderId = session.user.id;

  if (senderId === targetUserId)
    return NextResponse.json({ error: "Cannot like yourself" }, { status: 400 });

  // Compute compatibility score
  const [me, target] = await Promise.all([
    prisma.user.findUnique({ where: { id: senderId }, include: { personality: true, values: true } }),
    prisma.user.findUnique({ where: { id: targetUserId }, include: { personality: true, values: true } }),
  ]);

  const score = computeCompatibility(
    { personality: me?.personality ?? null, values: me?.values ?? null },
    { personality: target?.personality ?? null, values: target?.values ?? null }
  );

  // Create or update like
  await prisma.match.upsert({
    where: { senderId_receiverId: { senderId, receiverId: targetUserId } },
    create: { senderId, receiverId: targetUserId, status: "PENDING", score },
    update: { status: "PENDING", score },
  });

  // Check if target already liked sender (mutual match)
  const reciprocal = await prisma.match.findUnique({
    where: { senderId_receiverId: { senderId: targetUserId, receiverId: senderId } },
  });

  let mutualMatch = false;

  if (reciprocal?.status === "PENDING") {
    // Upgrade both to MATCHED
    await prisma.match.updateMany({
      where: {
        OR: [
          { senderId, receiverId: targetUserId },
          { senderId: targetUserId, receiverId: senderId },
        ],
      },
      data: { status: "MATCHED" },
    });

    // Create conversation if not exists
    const [u1, u2] = [senderId, targetUserId].sort();
    await prisma.conversation.upsert({
      where: { user1Id_user2Id: { user1Id: u1, user2Id: u2 } },
      create: { user1Id: u1, user2Id: u2 },
      update: {},
    });

    mutualMatch = true;
  }

  return NextResponse.json({ ok: true, mutualMatch });
}
