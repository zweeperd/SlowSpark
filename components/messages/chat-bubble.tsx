import { cn } from "@/lib/utils";
import { MessageType } from "@prisma/client";
import Image from "next/image";

interface ChatBubbleProps {
  content: string;
  type: MessageType;
  isMine: boolean;
  time: string;
}

export function ChatBubble({ content, type, isMine, time }: ChatBubbleProps) {
  return (
    <div className={cn("flex gap-2 max-w-[80%]", isMine ? "ml-auto flex-row-reverse" : "mr-auto")}>
      <div className="flex flex-col gap-1">
        {type === "GIF" ? (
          <div className={cn("rounded-2xl overflow-hidden", isMine ? "rounded-tr-sm" : "rounded-tl-sm")}>
            <Image src={content} alt="GIF" width={240} height={160} className="object-cover" unoptimized />
          </div>
        ) : type === "ICEBREAKER" ? (
          <div
            className={cn(
              "rounded-2xl px-4 py-3 text-sm border-2 italic",
              isMine
                ? "bg-rose-50 border-rose-200 text-rose-700 rounded-tr-sm"
                : "bg-amber-50 border-amber-200 text-amber-700 rounded-tl-sm"
            )}
          >
            💬 {content}
          </div>
        ) : type === "MUSIC_LINK" ? (
          <a
            href={content}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "rounded-2xl px-4 py-3 text-sm flex items-center gap-2 underline",
              isMine
                ? "bg-rose-500 text-white rounded-tr-sm"
                : "bg-stone-100 text-stone-800 rounded-tl-sm"
            )}
          >
            🎵 {content}
          </a>
        ) : (
          <div
            className={cn(
              "rounded-2xl px-4 py-3 text-sm",
              isMine
                ? "bg-rose-500 text-white rounded-tr-sm"
                : "bg-stone-100 text-stone-800 rounded-tl-sm"
            )}
          >
            {content}
          </div>
        )}
        <span className={cn("text-xs text-stone-400", isMine ? "text-right" : "text-left")}>
          {time}
        </span>
      </div>
    </div>
  );
}
