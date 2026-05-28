import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Plus, X, ChevronRight } from "lucide-react";

export default function UniversityPage({ params }) {
  const universityId = parseInt(params.id, 10);
  const [showAdd, setShowAdd] = useState(false);
  const { data: user } = useUser();
  const qc = useQueryClient();

  const { data: uniData } = useQuery({
    queryKey: ["university", universityId],
    queryFn: async () => {
      const r = await fetch(`/api/universities/${universityId}`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
  const { data: progData, isLoading } = useQuery({
    queryKey: ["programs", universityId],
    queryFn: async () => {
      const r = await fetch(`/api/universities/${universityId}/programs`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const u = uniData?.university;
  const programs = progData?.programs || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1">
          <a href="/browse" className="hover:text-gray-700">
            Browse
          </a>
          <ChevronRight size={12} />
          <span className="text-gray-700">{u?.name || "…"}</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
              {u?.name || "Loading…"}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {[u?.city, u?.country].filter(Boolean).join(", ") || ""}
            </p>
          </div>
          {user && (
            <button
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-3 py-2 hover:bg-blue-100"
            >
              <Plus size={16} /> Add program
            </button>
          )}
        </div>

        <h2 className="text-base font-semibold text-gray-900 mb-3">Programs</h2>
        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-24 bg-white border border-gray-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : programs.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <h3 className="text-base font-semibold text-gray-900">
              No programs yet
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Add the first program for this university.
            </p>
            {user && (
              <button
                onClick={() => setShowAdd(true)}
                className="mt-5 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
              >
                Add program
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {programs.map((p) => (
              <a
                key={p.id}
                href={`/u/${universityId}/p/${p.id}`}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:border-gray-300 hover:bg-gray-50 transition-colors block"
              >
                <h3 className="text-base font-semibold text-gray-900">
                  {p.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {p.degree_type || ""} · {p.duration_years || 4} years
                </p>
                <div className="flex gap-2 mt-4 flex-wrap">
                  <Pill>{p.course_count || 0} courses</Pill>
                  <Pill>{p.paper_count || 0} papers</Pill>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddProgramModal
          universityId={universityId}
          onClose={() => setShowAdd(false)}
          onSuccess={() => {
            setShowAdd(false);
            qc.invalidateQueries({ queryKey: ["programs", universityId] });
          }}
        />
      )}

      <Footer />
    </div>
  );
}

function AddProgramModal({ universityId, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [degreeType, setDegreeType] = useState("");
  const [duration, setDuration] = useState(4);
  const [error, setError] = useState(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universityId,
          name,
          degreeType,
          durationYears: duration,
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
            Add a program
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Program name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              placeholder="e.g. B.Tech Computer Science"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Degree type
              </label>
              <input
                value={degreeType}
                onChange={(e) => setDegreeType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                placeholder="Bachelors"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Duration (years)
              </label>
              <input
                type="number"
                min="1"
                max="8"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value, 10) || 4)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              />
            </div>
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
            disabled={!name.trim() || mutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-2"
          >
            {mutation.isPending ? "Adding…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
