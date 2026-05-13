"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChatBubble } from "@/components/messages/chat-bubble";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import PusherClient from "pusher-js";
import { getInitials } from "@/lib/utils";
import { format } from "date-fns";
import { Send, Image as ImageIcon, Music, ArrowLeft, Smile } from "lucide-react";
import type { Message, MessageType, Profile, User } from "@prisma/client";

interface Props {
  conversation: { id: string };
  messages: Message[];
  currentUserId: string;
  otherUser: User & { profile: Profile | null };
  icebreakers: string[];
}

export function ChatClient({ conversation, messages: initial, currentUserId, otherUser, icebreakers }: Props) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(initial);
  const [text, setText] = useState("");
  const [showIcebreakers, setShowIcebreakers] = useState(initial.length === 0);
  const [showGiphy, setShowGiphy] = useState(false);
  const [gifSearch, setGifSearch] = useState("");
  const [gifs, setGifs] = useState<{ id: string; url: string; preview: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const name = otherUser.profile?.displayName ?? otherUser.name ?? "Unknown";
  const photo = otherUser.profile?.photos[0] ?? otherUser.image ?? undefined;

  // Real-time via Pusher
  useEffect(() => {
    const client = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });
    const channel = client.subscribe(`conversation-${conversation.id}`);
    channel.bind("new-message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => {
      client.unsubscribe(`conversation-${conversation.id}`);
      client.disconnect();
    };
  }, [conversation.id]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(content: string, type: MessageType = "TEXT") {
    if (!content.trim()) return;
    setLoading(true);
    setText("");
    try {
      await fetch(`/api/messages/${conversation.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, type }),
      });
    } finally {
      setLoading(false);
    }
  }

  async function searchGifs() {
    if (!gifSearch.trim()) return;
    const res = await fetch(`/api/giphy?q=${encodeURIComponent(gifSearch)}`);
    const data = await res.json();
    setGifs(data.gifs);
  }

  return (
    <div className="flex flex-col h-screen max-h-screen bg-stone-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-stone-100 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft size={20} />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarImage src={photo} />
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-stone-900">{name}</p>
          <p className="text-xs text-stone-400">SlowSpark match</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {showIcebreakers && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-2">
            <p className="text-xs font-semibold text-amber-700 mb-3">💡 Icebreakers for you two</p>
            <div className="flex flex-col gap-2">
              {icebreakers.map((q, i) => (
                <button
                  key={i}
                  onClick={() => { send(q, "ICEBREAKER"); setShowIcebreakers(false); }}
                  className="text-left text-sm text-amber-800 bg-white rounded-xl px-3 py-2.5 border border-amber-100 hover:border-amber-300 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowIcebreakers(false)}
              className="text-xs text-amber-500 mt-2 hover:text-amber-700"
            >
              Dismiss
            </button>
          </div>
        )}

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            content={msg.content}
            type={msg.type}
            isMine={msg.senderId === currentUserId}
            time={format(new Date(msg.createdAt), "HH:mm")}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* GIF picker */}
      {showGiphy && (
        <div className="bg-white border-t border-stone-100 p-3 shrink-0">
          <div className="flex gap-2 mb-3">
            <input
              value={gifSearch}
              onChange={(e) => setGifSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchGifs()}
              placeholder="Search GIFs…"
              className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            <Button size="sm" onClick={searchGifs}>Search</Button>
          </div>
          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
            {gifs.map((g) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={g.id}
                src={g.preview}
                alt="gif"
                className="rounded-lg cursor-pointer hover:opacity-80 transition-opacity object-cover h-20 w-full"
                onClick={() => { send(g.url, "GIF"); setShowGiphy(false); setGifs([]); }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white border-t border-stone-100 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowIcebreakers((v) => !v)}
          title="Icebreakers"
        >
          <Smile size={20} className="text-amber-500" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowGiphy((v) => !v)}
          title="Send GIF"
        >
          <ImageIcon size={20} className="text-stone-400" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            const url = prompt("Paste a music link (Spotify, YouTube, etc.):");
            if (url) send(url, "MUSIC_LINK");
          }}
          title="Share music"
        >
          <Music size={20} className="text-stone-400" />
        </Button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send(text)}
          placeholder="Type a message…"
          className="flex-1 rounded-xl border border-stone-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 bg-stone-50"
        />
        <Button
          size="icon"
          onClick={() => send(text)}
          disabled={!text.trim() || loading}
          className="rounded-xl"
        >
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
}
