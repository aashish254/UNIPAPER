import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import Ring from "@/components/Ring";
import useUser from "@/utils/useUser";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Wallet, FileText, Eye, Award } from "lucide-react";

export default function DashboardPage() {
  const { data: user, loading } = useUser();
  const { data, isLoading } = useQuery({
    queryKey: ["earnings"],
    queryFn: async () => {
      const r = await fetch("/api/me/earnings");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    enabled: !!user,
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        {!user && !loading && (
          <div className="max-w-2xl mx-auto px-4 py-16 text-center">
            <h1 className="text-2xl font-semibold text-gray-900">
              Sign in to view your dashboard
            </h1>
            <a
              href="/account/signin?callbackUrl=/dashboard"
              className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              Sign in
            </a>
          </div>
        )}
      </div>
    );
  }

  const profile = data?.profile;
  const stats = data?.stats;
  const daily = (data?.dailyEarnings || []).map((d) => ({
    date: new Date(d.day).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    cents: d.cents,
    dollars: d.cents / 100,
  }));
  const topPapers = data?.topPapers || [];
  const approvalRate =
    stats && stats.approved_papers + stats.rejected_papers > 0
      ? Math.round(
          (stats.approved_papers /
            (stats.approved_papers + stats.rejected_papers)) *
            100,
        )
      : 100;

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
              Creator dashboard
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Earnings, views, and top-performing uploads.
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href="/dashboard/withdrawals"
              className="bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-3 py-2 hover:bg-blue-100"
            >
              Withdrawals
            </a>
            <a
              href="/upload"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-3 py-2"
            >
              Upload new paper
            </a>
          </div>
        </div>

        {isLoading || !profile ? (
          <div className="grid sm:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-28 bg-white border border-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={Wallet}
                label="Available balance"
                value={`$${(profile.availableBalanceCents / 100).toFixed(2)}`}
                sublabel="Cashable now"
              />
              <StatCard
                icon={Wallet}
                label="Lifetime earnings"
                value={`$${(profile.totalEarningsCents / 100).toFixed(2)}`}
                sublabel={`${stats.total_ad_impressions} ad impressions`}
              />
              <StatCard
                icon={FileText}
                label="Approved papers"
                value={stats.approved_papers}
                sublabel={`${stats.pending_papers} pending`}
              />
              <StatCard
                icon={Eye}
                label="Total views"
                value={stats.total_views}
                sublabel="all-time"
              />
            </div>

            {/* Earnings chart + Rings */}
            <div className="mt-6 grid lg:grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-6 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">
                      Earnings — last 30 days
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      USD, your 40% share
                    </p>
                  </div>
                  <Pill variant="status" dotColor="#2563EB">
                    Live
                  </Pill>
                </div>
                {daily.length === 0 ? (
                  <div className="h-56 flex items-center justify-center text-sm text-gray-500">
                    No earnings yet. Upload approved papers to start earning.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={daily}>
                      <CartesianGrid stroke="#F3F4F6" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11, fill: "#6B7280" }}
                        axisLine={{ stroke: "#E5E7EB" }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: "#6B7280" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: 12,
                          border: "1px solid #E5E7EB",
                          borderRadius: 8,
                        }}
                        formatter={(v) => `$${v.toFixed(2)}`}
                      />
                      <Line
                        type="monotone"
                        dataKey="dollars"
                        stroke="#2563EB"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">
                  Quality
                </h2>
                <div className="flex items-center gap-5">
                  <Ring
                    value={approvalRate}
                    max={100}
                    size={84}
                    stroke={4}
                    color="#EA580C"
                    label={`${approvalRate}%`}
                  />
                  <div className="text-xs text-gray-500">
                    Approval rate from peer review
                  </div>
                </div>
                <div className="mt-5 pt-5 border-t border-gray-200">
                  <div className="flex items-center gap-3">
                    <Award size={16} className="text-gray-500" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 capitalize">
                        {profile.badgeLevel.replace("_", " ")}
                      </div>
                      <div className="text-xs text-gray-500">
                        Reputation: {profile.reputationScore}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Top papers */}
            <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Top-earning papers
              </h2>
              {topPapers.length === 0 ? (
                <div className="text-sm text-gray-500 py-4">
                  No earnings yet. Upload approved papers to start earning.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {topPapers.map((p) => (
                    <a
                      key={p.id}
                      href={`/paper/${p.id}`}
                      className="flex justify-between items-center py-3 hover:bg-gray-50 -mx-2 px-2 rounded-md"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {p.title ||
                            `${p.course_code} · ${p.exam_type_name} · ${p.year}`}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {p.view_count} views
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-gray-900">
                        ${(p.uploader_earnings_cents / 100).toFixed(2)}
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sublabel }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-medium text-gray-500">{label}</div>
        <Icon size={14} className="text-gray-400" />
      </div>
      <div className="text-2xl font-semibold text-gray-900 tracking-tight">
        {value}
      </div>
      {sublabel && <div className="text-xs text-gray-500 mt-1">{sublabel}</div>}
    </div>
  );
}
