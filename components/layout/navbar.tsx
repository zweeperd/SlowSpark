"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, MessageCircle, User, Settings, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/matches", icon: Flame, label: "Discover" },
  { href: "/messages", icon: MessageCircle, label: "Messages" },
  { href: "/profile", icon: User, label: "Profile" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-stone-100 bg-white/95 backdrop-blur-sm md:hidden">
      {NAV.map(({ href, icon: Icon, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors",
              active ? "text-rose-500" : "text-stone-400 hover:text-stone-600"
            )}
          >
            <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
            <span className="font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 md:left-0 md:border-r md:border-stone-100 md:bg-white md:p-6 md:gap-2">
      <Link href="/matches" className="flex items-center gap-2 mb-8">
        <Heart className="text-rose-500" size={28} fill="currentColor" />
        <span className="text-xl font-bold text-stone-900">SlowSpark</span>
      </Link>
      {NAV.map(({ href, icon: Icon, label }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
              active
                ? "bg-rose-50 text-rose-600"
                : "text-stone-500 hover:bg-stone-50 hover:text-stone-800"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </aside>
  );
}
