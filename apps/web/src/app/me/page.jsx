import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Copy, Check, LogOut, Award, Shield } from "lucide-react";

export default function MePage() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [displayName, setDisplayName] = useState("");

  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await fetch("/api/me/profile")).json(),
    enabled: !!user,
  });

  const { data: referral } = useQuery({
    queryKey: ["referral"],
    queryFn: async () => (await fetch("/api/me/referral")).json(),
    enabled: !!user,
  });

  useEffect(() => {
    if (meData?.profile) setDisplayName(meData.profile.display_name || "");
  }, [meData?.profile?.display_name]);

  const save = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me"] }),
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">Sign in</h1>
          <a
            href="/account/signin?callbackUrl=/me"
            className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  const profile = meData?.profile;
  const copyCode = () => {
    if (!referral?.referralCode) return;
    navigator.clipboard.writeText(referral.referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
          Your profile
        </h1>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Account
          </h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Display name
              </label>
              <div className="flex gap-2">
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-md"
                />
                <button
                  onClick={() => save.mutate()}
                  disabled={save.isPending}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-2"
                >
                  Save
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Email
              </label>
              <div className="text-sm text-gray-700">{user.email}</div>
            </div>
          </div>
        </div>

        {profile && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Award size={16} /> Reputation
            </h2>
            <div className="flex flex-wrap gap-3">
              <Pill>Score: {profile.reputation_score}</Pill>
              <Pill variant="status" dotColor="#2563EB">
                {profile.badge_level.replace("_", " ")}
              </Pill>
              <Pill>Credits: {profile.credits}</Pill>
            </div>
          </div>
        )}

        {referral && (
          <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-2">
              Refer friends
            </h2>
            <p className="text-sm text-gray-600">
              Share your code — both of you get 7 days of Premium when they sign
              up.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <code className="flex-1 px-3 py-2 text-sm font-mono bg-gray-50 border border-gray-200 rounded-md">
                {referral.referralCode}
              </code>
              <button
                onClick={copyCode}
                className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-3 py-2 hover:bg-blue-100"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="mt-3 text-xs text-gray-500">
              {referral.referredCount} friends joined with your code
            </div>
          </div>
        )}

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">
            Quick links
          </h2>
          <div className="grid sm:grid-cols-2 gap-2">
            <a
              href="/dashboard"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Creator dashboard
            </a>
            <a
              href="/dashboard/withdrawals"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Withdrawals
            </a>
            <a
              href="/review-queue"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Review queue
            </a>
            <a
              href="/bookmarks"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Bookmarks
            </a>
            <a
              href="/notifications"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Notifications
            </a>
            <a
              href="/premium"
              className="text-sm text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
            >
              Premium
            </a>
            {meData?.isAdmin && (
              <a
                href="/admin"
                className="text-sm text-blue-600 font-medium hover:text-blue-700 px-3 py-2 rounded-md hover:bg-blue-50 flex items-center gap-1.5"
              >
                <Shield size={14} /> Admin panel
              </a>
            )}
          </div>
        </div>

        <div className="mt-6">
          <a
            href="/account/logout"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50"
          >
            <LogOut size={14} /> Sign out
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}
