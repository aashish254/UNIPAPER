import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Plus, X, ChevronRight } from "lucide-react";

export default function ProgramPage({ params }) {
  const universityId = parseInt(params.id, 10);
  const programId = parseInt(params.programId, 10);
  const [showAdd, setShowAdd] = useState(false);
  const { data: user } = useUser();
  const qc = useQueryClient();

  const { data: progData } = useQuery({
    queryKey: ["program", programId],
    queryFn: async () => {
      const r = await fetch(`/api/programs/${programId}`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
  const { data: courseData, isLoading } = useQuery({
    queryKey: ["courses", programId],
    queryFn: async () => {
      const r = await fetch(`/api/programs/${programId}/courses`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const program = progData?.program;
  const courses = courseData?.courses || [];

  const grouped = useMemo(() => {
    const map = {};
    for (const c of courses) {
      const sem = c.semester_number || 0;
      if (!map[sem]) map[sem] = [];
      map[sem].push(c);
    }
    return Object.entries(map).sort(
      ([a], [b]) => parseInt(a, 10) - parseInt(b, 10),
    );
  }, [courses]);

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1 flex-wrap">
          <a href="/browse" className="hover:text-gray-700">
            Browse
          </a>
          <ChevronRight size={12} />
          <a href={`/u/${universityId}`} className="hover:text-gray-700">
            {program?.university_name || "University"}
          </a>
          <ChevronRight size={12} />
          <span className="text-gray-700">{program?.name || "…"}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
              {program?.name || "Loading…"}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {program?.degree_type || ""} · {program?.duration_years || 4}{" "}
              years
            </p>
          </div>
          {user && (
            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-3 py-2 hover:bg-blue-100"
            >
              <Plus size={16} /> Add course
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-24 bg-white border border-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <h3 className="text-base font-semibold text-gray-900">
              No courses yet
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Add the first course for this program.
            </p>
            {user && (
              <button
                onClick={() => setShowAdd(true)}
                className="mt-5 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
              >
                Add course
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map(([sem, list]) => (
              <div key={sem}>
                <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  Semester {sem}
                  <Pill>{list.length} courses</Pill>
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((c) => (
                    <a
                      key={c.id}
                      href={`/c/${c.id}`}
                      className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 hover:bg-gray-50 transition-colors block"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-gray-500">
                            {c.code}
                          </div>
                          <h3 className="text-sm font-semibold text-gray-900 mt-0.5 truncate">
                            {c.name}
                          </h3>
                        </div>
                        <Pill>{c.paper_count || 0}</Pill>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddCourseModal
          programId={programId}
          duration={program?.duration_years || 4}
          onClose={() => setShowAdd(false)}
          onSuccess={() => {
            setShowAdd(false);
            qc.invalidateQueries({ queryKey: ["courses", programId] });
          }}
        />
      )}

      <Footer />
    </div>
  );
}

function AddCourseModal({ programId, duration, onClose, onSuccess }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [semester, setSemester] = useState(1);
  const [credits, setCredits] = useState("");
  const [error, setError] = useState(null);
  const maxSem = duration * 2;

  const mutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId,
          code,
          name,
          semesterNumber: semester,
          credits: credits ? parseInt(credits, 10) : null,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess,
    onError: (err) => setError(err.message),
  });

  return (
    <div className="fixed inset-0 bg-gray-900/40 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-gray-200 w-full max-w-md shadow-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            Add a course
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Course code
              </label>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                placeholder="MAT2001"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Credits
              </label>
              <input
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                type="number"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                placeholder="3"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Course name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              placeholder="Statistics for Engineers"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(parseInt(e.target.value, 10))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 bg-white"
            >
              {[...Array(maxSem)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  Semester {i + 1}
                </option>
              ))}
            </select>
          </div>
          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 px-3 py-2 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={!code.trim() || !name.trim() || mutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-2"
          >
            {mutation.isPending ? "Adding…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
