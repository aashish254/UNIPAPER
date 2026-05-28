import { useQuery } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Bookmark, Calendar, Eye } from "lucide-react";

export default function BookmarksPage() {
  const { data: user } = useUser();
  const { data, isLoading } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: async () => (await fetch("/api/bookmarks")).json(),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">
            Sign in to view bookmarks
          </h1>
          <a
            href="/account/signin?callbackUrl=/bookmarks"
            className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  const bookmarks = data?.bookmarks || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Bookmark size={24} /> Saved papers
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Your study list, ready when you are.
        </p>

        <div className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 bg-white border border-gray-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
              <Bookmark size={28} className="text-gray-400 mx-auto mb-2" />
              <h3 className="text-base font-semibold text-gray-900">
                No bookmarks yet
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Save papers from their detail page to find them here later.
              </p>
              <a
                href="/browse"
                className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
              >
                Browse papers
              </a>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((b) => (
                <a
                  key={b.id}
                  href={`/paper/${b.paper_id}`}
                  className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {b.title ||
                          `${b.course_code} · ${b.exam_type_name} · ${b.year}`}
                      </h3>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <Pill>
                          <Calendar size={11} /> {b.year}
                        </Pill>
                        <Pill>Sem {b.semester}</Pill>
                        <Pill>{b.exam_type_name}</Pill>
                        <Pill>
                          <Eye size={11} /> {b.view_count || 0}
                        </Pill>
                      </div>
                    </div>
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
