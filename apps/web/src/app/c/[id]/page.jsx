import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import {
  ChevronRight,
  Eye,
  Calendar,
  Upload as UploadIcon,
  BellPlus,
  Bell,
} from "lucide-react";

export default function CoursePage({ params }) {
  const courseId = parseInt(params.id, 10);
  const [activeTab, setActiveTab] = useState("all");
  const { data: user } = useUser();
  const qc = useQueryClient();

  const { data: courseData } = useQuery({
    queryKey: ["course", courseId],
    queryFn: async () => {
      const r = await fetch(`/api/courses/${courseId}`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const { data: examTypesData } = useQuery({
    queryKey: ["examTypes"],
    queryFn: async () => {
      const r = await fetch("/api/exam-types");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const { data: papersData, isLoading } = useQuery({
    queryKey: ["papers", courseId],
    queryFn: async () => {
      const r = await fetch(`/api/papers?courseId=${courseId}&limit=200`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const { data: subs } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: async () => {
      const r = await fetch("/api/subscriptions");
      if (!r.ok) return { subscriptions: [] };
      return r.json();
    },
    enabled: !!user,
  });

  const subscribed = useMemo(() => {
    return (subs?.subscriptions || []).some((s) => s.course_id === courseId);
  }, [subs, courseId]);

  const subMutation = useMutation({
    mutationFn: async () => {
      if (subscribed) {
        await fetch(`/api/subscriptions?courseId=${courseId}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/subscriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId }),
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscriptions"] }),
  });

  const course = courseData?.course;
  const examTypes = examTypesData?.examTypes || [];
  const allPapers = papersData?.papers || [];

  const filteredPapers = useMemo(() => {
    if (activeTab === "all") return allPapers;
    return allPapers.filter((p) => p.exam_type_id === parseInt(activeTab, 10));
  }, [allPapers, activeTab]);

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1 flex-wrap">
          <a href="/browse" className="hover:text-gray-700">
            Browse
          </a>
          <ChevronRight size={12} />
          {course?.university_id && (
            <>
              <a
                href={`/u/${course.university_id}`}
                className="hover:text-gray-700"
              >
                {course.university_name}
              </a>
              <ChevronRight size={12} />
              <a
                href={`/u/${course.university_id}/p/${course.program_id}`}
                className="hover:text-gray-700"
              >
                {course.program_name}
              </a>
              <ChevronRight size={12} />
            </>
          )}
          <span className="text-gray-700">{course?.code || "…"}</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-medium text-gray-500 mb-1">
              {course?.code} · Semester {course?.semester_number}
            </div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
              {course?.name || "Loading…"}
            </h1>
            <div className="flex flex-wrap gap-2 mt-3">
              <Pill>{allPapers.length} papers</Pill>
              {course?.credits && <Pill>{course.credits} credits</Pill>}
            </div>
          </div>
          <div className="flex gap-2">
            {user && (
              <button
                onClick={() => subMutation.mutate()}
                className={`inline-flex items-center gap-1.5 text-sm font-medium rounded-md px-3 py-2 transition-colors ${
                  subscribed
                    ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                    : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {subscribed ? <Bell size={14} /> : <BellPlus size={14} />}
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
            <a
              href={`/upload?courseId=${courseId}`}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-3 py-2"
            >
              <UploadIcon size={14} /> Upload paper
            </a>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6 overflow-x-auto">
          <div className="flex gap-6 min-w-max">
            <TabButton
              active={activeTab === "all"}
              onClick={() => setActiveTab("all")}
            >
              All
            </TabButton>
            {examTypes.map((e) => (
              <TabButton
                key={e.id}
                active={activeTab === String(e.id)}
                onClick={() => setActiveTab(String(e.id))}
              >
                {e.name}
              </TabButton>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-20 bg-white border border-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : filteredPapers.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <h3 className="text-base font-semibold text-gray-900">
              No papers yet
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Be the first to upload one for this course and start earning.
            </p>
            <a
              href={`/upload?courseId=${courseId}`}
              className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              <UploadIcon size={16} /> Upload paper
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPapers.map((p) => (
              <PaperRow key={p.id} paper={p} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`text-sm pb-3 -mb-[1px] border-b-2 transition-colors whitespace-nowrap ${
        active
          ? "text-gray-900 font-medium border-blue-600"
          : "text-gray-500 font-normal border-transparent hover:text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}

function PaperRow({ paper }) {
  const title =
    paper.title ||
    `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`;
  return (
    <a
      href={`/paper/${paper.id}`}
      className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 hover:bg-gray-50 transition-colors"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900 truncate">
            {title}
          </h3>
          <div className="flex gap-2 mt-2 flex-wrap">
            <Pill>
              <Calendar size={11} /> {paper.year}
            </Pill>
            <Pill>Sem {paper.semester}</Pill>
            <Pill>{paper.exam_type_name}</Pill>
            <Pill>
              <Eye size={11} /> {paper.view_count || 0} views
            </Pill>
          </div>
        </div>
        <span className="text-xs text-gray-500">
          by {paper.uploader_name || "Anonymous"}
        </span>
      </div>
    </a>
  );
}
