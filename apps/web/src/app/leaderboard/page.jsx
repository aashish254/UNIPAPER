import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import { Trophy } from "lucide-react";

export default function LeaderboardPage() {
  const [period, setPeriod] = useState("all");
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard", period],
    queryFn: async () =>
      (await fetch(`/api/leaderboard?period=${period}`)).json(),
  });
  const rows = data?.leaderboard || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Trophy size={24} /> Top contributors
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          The students keeping the library alive.
        </p>

        <div className="mt-6 border-b border-gray-200 flex gap-6">
          {["all", "month", "week"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`text-sm pb-3 -mb-[1px] border-b-2 capitalize transition-colors ${period === p ? "text-gray-900 font-medium border-blue-600" : "text-gray-500 border-transparent hover:text-gray-700"}`}
            >
              {p === "all" ? "All-time" : `This ${p}`}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-14 bg-white border border-gray-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
              No contributors yet for this period.
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
              {rows.map((u, i) => (
                <a
                  key={u.user_id}
                  href={`/profile/${u.user_id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${i < 3 ? "bg-blue-50 text-blue-600" : "bg-gray-50 text-gray-500"}`}
                    >
                      #{i + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {u.display_name || "Student"}
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {u.badge_level.replace("_", " ")}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Pill>{u.paper_count} papers</Pill>
                    <Pill>{u.total_views} views</Pill>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
