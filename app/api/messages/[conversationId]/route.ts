export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { z } from "zod";

const schema = z.object({
  content: z.string().min(1).max(2000),
  type: z.enum(["TEXT", "GIF", "MUSIC_LINK", "ICEBREAKER"]).default("TEXT"),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { conversationId } = await params;

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
  });

  if (
    !conversation ||
    (conversation.user1Id !== session.user.id && conversation.user2Id !== session.user.id)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const data = schema.safeParse(body);
  if (!data.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: session.user.id,
      content: data.data.content,
      type: data.data.type,
    },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  // Broadcast via Pusher
  await pusherServer.trigger(`conversation-${conversationId}`, "new-message", message);

  return NextResponse.json({ ok: true, message });
}
