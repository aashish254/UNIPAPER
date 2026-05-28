import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import { Award, Calendar, Eye } from "lucide-react";

export default function PublicProfile({ params }) {
  const userId = params.id;
  const { data, isLoading } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () =>
      (await fetch(`/api/users/${encodeURIComponent(userId)}`)).json(),
  });
  const profile = data?.profile;
  const papers = data?.papers || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {isLoading || !profile ? (
          <div className="h-32 bg-white border border-gray-200 rounded-xl animate-pulse" />
        ) : (
          <>
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center text-lg font-semibold text-gray-700">
                  {(profile.display_name || "S").slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
                    {profile.display_name || "Student"}
                  </h1>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Pill>
                      <Award size={11} />{" "}
                      {profile.badge_level.replace("_", " ")}
                    </Pill>
                    <Pill>{profile.reputation_score} reputation</Pill>
                    <Pill>{data.approvedCount} papers</Pill>
                  </div>
                </div>
              </div>
            </div>

            <h2 className="text-base font-semibold text-gray-900 mt-8 mb-3">
              Uploaded papers
            </h2>
            {papers.length === 0 ? (
              <div className="text-sm text-gray-500 py-4">
                No approved papers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {papers.map((p) => (
                  <a
                    key={p.id}
                    href={`/paper/${p.id}`}
                    className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="text-sm font-semibold text-gray-900">
                      {p.title ||
                        `${p.course_code} · ${p.exam_type_name} · ${p.year}`}
                    </h3>
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <Pill>
                        <Calendar size={11} /> {p.year}
                      </Pill>
                      <Pill>Sem {p.semester}</Pill>
                      <Pill>{p.exam_type_name}</Pill>
                      <Pill>
                        <Eye size={11} /> {p.view_count || 0}
                      </Pill>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
