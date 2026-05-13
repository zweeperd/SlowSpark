import { Heart } from "lucide-react";
import Link from "next/link";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50">
      <header className="flex items-center gap-2 px-6 py-5">
        <Link href="/" className="flex items-center gap-2">
          <Heart className="text-rose-500 fill-rose-500" size={22} />
          <span className="text-lg font-bold text-stone-900">SlowSpark</span>
        </Link>
      </header>
      <main className="max-w-lg mx-auto px-4 pb-20">{children}</main>
    </div>
  );
}
