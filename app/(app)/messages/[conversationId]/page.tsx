import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ChatClient } from "./chat-client";
import { generateIcebreakers } from "@/lib/matching";

interface Props {
  params: Promise<{ conversationId: string }>;
}

export default async function ChatPage({ params }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const { conversationId } = await params;

  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      user1: { include: { profile: true, values: true } },
      user2: { include: { profile: true, values: true } },
      messages: { orderBy: { createdAt: "asc" }, take: 100 },
    },
  });

  if (
    !conversation ||
    (conversation.user1Id !== session.user.id &&
      conversation.user2Id !== session.user.id)
  ) {
    redirect("/messages");
  }

  const other =
    conversation.user1Id === session.user.id
      ? conversation.user2
      : conversation.user1;

  const me =
    conversation.user1Id === session.user.id
      ? conversation.user1
      : conversation.user2;

  const icebreakers = generateIcebreakers(me.values, other.values);

  return (
    <ChatClient
      conversation={conversation}
      messages={conversation.messages}
      currentUserId={session.user.id}
      otherUser={other}
      icebreakers={icebreakers}
    />
  );
}
