import Link from "next/link";
import { Heart, Star, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <Heart className="text-rose-500 fill-rose-500" size={26} />
          <span className="text-xl font-bold text-stone-900">SlowSpark</span>
        </div>
        <Link href="/login">
          <Button variant="outline" size="sm">Sign in</Button>
        </Link>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-700 text-xs font-semibold rounded-full px-4 py-1.5 mb-6">
          <Sparkles size={12} />
          Science-based matching
        </div>
        <h1 className="text-5xl font-extrabold text-stone-900 leading-tight tracking-tight mb-6">
          Connections that{" "}
          <span className="text-rose-500">actually last.</span>
        </h1>
        <p className="text-lg text-stone-600 max-w-xl mb-10 leading-relaxed">
          SlowSpark uses the Big Five personality framework and deep value alignment to match you
          with people who truly complement your life — not just your swiping habits.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/login">
            <Button size="lg" className="px-10">
              Start for free
            </Button>
          </Link>
          <Link href="#how-it-works">
            <Button variant="outline" size="lg" className="px-10">
              How it works
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="how-it-works" className="py-20 px-6 max-w-5xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-center text-stone-900 mb-12">
          Built differently, on purpose.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Star className="text-amber-500" size={28} />,
              title: "Big Five Matching",
              body: "Your personality is scored across 5 science-backed dimensions. We find people whose traits predict long-term harmony — not just initial spark.",
            },
            {
              icon: <Heart className="text-rose-500" size={28} />,
              title: "Value Alignment",
              body: "Career, family, faith, adventure — we score what matters most to you and find people who share your core life values.",
            },
            {
              icon: <Shield className="text-green-500" size={28} />,
              title: "Privacy & Safety",
              body: "SMS-verified profiles, gatekeeping filters, and optional Incognito Mode keep you in full control of who sees you.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
              <div className="mb-4">{f.icon}</div>
              <h3 className="font-semibold text-stone-900 mb-2">{f.title}</h3>
              <p className="text-sm text-stone-500 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-stone-900 mb-3">Simple, fair pricing.</h2>
          <p className="text-center text-stone-500 mb-12">Free to match. Pay only when you want more.</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { name: "Free", price: "€0", desc: "Profile + basic matching + gatekeeping filter", cta: "Get started", highlight: false },
              { name: "Weekly", price: "€1.50", period: "/week", desc: "Incognito Mode + unlimited likes", cta: "Go weekly", highlight: false },
              { name: "Monthly", price: "€5", period: "/month", desc: "Incognito Mode + unlimited likes", cta: "Go monthly", highlight: true },
              { name: "Yearly", price: "€50", period: "/year", desc: "Best value — save 17% vs monthly", cta: "Go yearly", highlight: false },
            ].map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl p-6 flex flex-col gap-3 ${
                  p.highlight
                    ? "bg-rose-500 text-white shadow-lg shadow-rose-200 scale-105"
                    : "bg-stone-50 border border-stone-100"
                }`}
              >
                <span className={`text-sm font-semibold ${p.highlight ? "text-rose-100" : "text-stone-500"}`}>
                  {p.name}
                </span>
                <div className={`text-3xl font-extrabold ${p.highlight ? "text-white" : "text-stone-900"}`}>
                  {p.price}
                  {p.period && <span className="text-sm font-normal">{p.period}</span>}
                </div>
                <p className={`text-sm flex-1 ${p.highlight ? "text-rose-100" : "text-stone-500"}`}>{p.desc}</p>
                <Link href="/login">
                  <Button
                    variant={p.highlight ? "secondary" : "outline"}
                    size="sm"
                    className={`w-full ${p.highlight ? "bg-white text-rose-600 hover:bg-rose-50" : ""}`}
                  >
                    {p.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-stone-400">
        © {new Date().getFullYear()} SlowSpark. Made with depth, not speed.
      </footer>
    </main>
  );
}
