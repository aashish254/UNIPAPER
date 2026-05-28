import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Crown, Check, Zap, ShieldCheck, Sparkles } from "lucide-react";

export default function PremiumPage() {
  const { data: user } = useUser();
  const [activated, setActivated] = useState(false);
  const qc = useQueryClient();

  const { data: status } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => (await fetch("/api/me/premium-status")).json(),
    enabled: !!user,
  });

  const activate = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/premium/activate", { method: "POST" });
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    onSuccess: () => {
      setActivated(true);
      qc.invalidateQueries({ queryKey: ["premium-status"] });
    },
  });

  const features = [
    {
      icon: Zap,
      title: "Instant access",
      desc: "Skip ads on every paper view.",
    },
    {
      icon: ShieldCheck,
      title: "Priority moderation",
      desc: "Your uploads jump the review queue.",
    },
    {
      icon: Sparkles,
      title: "Better OCR",
      desc: "Higher accuracy auto-tagging on upload.",
    },
  ];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center">
          <Pill variant="soft" className="mb-4">
            <Crown size={14} /> Premium
          </Pill>
          <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
            Skip the ads. Study faster.
          </h1>
          <p className="text-sm text-gray-600 mt-3 max-w-xl mx-auto">
            For students cramming before the exam — get instant access to every
            paper, no ads, no waiting.
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-xl p-6"
              >
                <div className="w-9 h-9 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Icon size={18} />
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {f.title}
                </h3>
                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-8 max-w-md mx-auto">
          <div className="text-center">
            <div className="text-xs font-medium text-gray-500">30-day pass</div>
            <div className="text-4xl font-semibold text-gray-900 tracking-tight mt-1">
              $4.99
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Auto-renew off · Cancel anytime
            </div>
          </div>
          <ul className="mt-5 space-y-1">
            <li className="text-sm text-gray-600 py-1">
              <span className="text-gray-400 mr-2">-</span> Ad-free viewing for
              30 days
            </li>
            <li className="text-sm text-gray-600 py-1">
              <span className="text-gray-400 mr-2">-</span> Priority upload
              review
            </li>
            <li className="text-sm text-gray-600 py-1">
              <span className="text-gray-400 mr-2">-</span> Better OCR &
              metadata extraction
            </li>
            <li className="text-sm text-gray-600 py-1">
              <span className="text-gray-400 mr-2">-</span> Supports student
              creators
            </li>
          </ul>
          {status?.isPremium ? (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-700 text-center">
              <Check size={14} className="inline mr-1" /> You're Premium until{" "}
              {new Date(status.expiresAt).toLocaleDateString()}
            </div>
          ) : activated ? (
            <div className="mt-6 bg-green-50 border border-green-200 rounded-md p-3 text-sm text-green-700 text-center">
              Activated! Enjoy ad-free.
            </div>
          ) : !user ? (
            <a
              href="/account/signin?callbackUrl=/premium"
              className="mt-6 block bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-4 py-2.5 text-center"
            >
              Sign in to subscribe
            </a>
          ) : (
            <button
              onClick={() => activate.mutate()}
              disabled={activate.isPending}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2.5"
            >
              {activate.isPending ? "Activating…" : "Subscribe"}
            </button>
          )}
          <p className="mt-3 text-xs text-gray-500 text-center">
            v1: subscriptions are activated as a 30-day pass. Real payment
            integration coming soon.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
