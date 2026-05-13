import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

export default async function MessagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ user1Id: session.user.id }, { user2Id: session.user.id }],
    },
    include: {
      user1: { include: { profile: true } },
      user2: { include: { profile: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="max-w-lg mx-auto px-4 pt-8">
      <h1 className="text-2xl font-bold text-stone-900 mb-6">Messages</h1>

      {conversations.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-4">💬</p>
          <p className="text-stone-600 font-medium">No conversations yet</p>
          <p className="text-stone-400 text-sm mt-1">
            Match with someone to start chatting
          </p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-stone-50">
          {conversations.map((conv) => {
            const other =
              conv.user1Id === session.user.id ? conv.user2 : conv.user1;
            const lastMsg = conv.messages[0];
            const name = other.profile?.displayName ?? other.name ?? "Unknown";

            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="flex items-center gap-4 py-4 hover:bg-stone-50 -mx-4 px-4 rounded-xl transition-colors"
              >
                <Avatar className="h-12 w-12 shrink-0">
                  <AvatarImage src={other.image ?? other.profile?.photos[0]} />
                  <AvatarFallback>{getInitials(name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-900 truncate">{name}</span>
                    {lastMsg && (
                      <span className="text-xs text-stone-400 shrink-0 ml-2">
                        {formatDistanceToNow(lastMsg.createdAt, { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-stone-500 truncate mt-0.5">
                    {lastMsg?.content ?? "Say hello!"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
