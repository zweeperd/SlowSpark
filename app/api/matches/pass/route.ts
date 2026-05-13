export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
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

  await prisma.match.upsert({
    where: { senderId_receiverId: { senderId, receiverId: targetUserId } },
    create: { senderId, receiverId: targetUserId, status: "REJECTED" },
    update: { status: "REJECTED" },
  });

  return NextResponse.json({ ok: true });
}
