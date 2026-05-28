import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import useUser from "@/utils/useUser";
import {
  Search,
  Plus,
  X,
  GraduationCap,
  ArrowRight,
  MapPin,
} from "lucide-react";

export default function BrowsePage() {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const { data: user } = useUser();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["universities", search],
    queryFn: async () => {
      const res = await fetch(
        `/api/universities?search=${encodeURIComponent(search)}`,
      );
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });

  const universities = data?.universities || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <style jsx global>{`
        @keyframes bCardIn { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        .bcard { animation: bCardIn .4s cubic-bezier(.22,1,.36,1) both; transition: transform .2s ease, box-shadow .2s ease; }
        .bcard:hover { transform: translateY(-3px); box-shadow: 0 12px 36px rgba(0,0,0,.08); }
      `}</style>
      <TopNav />

      {/* Header banner */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">
                Library
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
                Browse universities
              </h1>
              <p className="text-sm text-gray-500 mt-1.5">
                Drill down to your program, year, semester, and exam type.
              </p>
            </div>
            {user && (
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors shadow-sm"
              >
                <Plus size={15} /> Add university
              </button>
            )}
          </div>
          <div className="relative mt-6 max-w-lg">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by university name or city…"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400 shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-6 h-36"
                style={{ opacity: 1 - i * 0.1 }}
              >
                <div className="w-10 h-10 bg-gray-100 rounded-xl mb-3" />
                <div className="h-3.5 bg-gray-100 rounded w-2/3 mb-2.5" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : universities.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
            <GraduationCap size={40} className="text-gray-200 mx-auto mb-4" />
            <h3 className="text-base font-semibold text-gray-900">
              No universities found
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {search
                ? "Try a different search term."
                : "Be the first to add yours."}
            </p>
            {user && !search && (
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 mt-5 bg-blue-600 text-white text-sm font-semibold rounded-xl px-4 py-2.5"
              >
                <Plus size={15} /> Add university
              </button>
            )}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {universities.map((u, i) => (
              <a
                key={u.id}
                href={`/u/${u.id}`}
                className="bcard bg-white rounded-2xl border border-gray-200 p-6 block group"
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center font-bold text-blue-600 text-lg flex-shrink-0">
                    {u.name.slice(0, 1).toUpperCase()}
                  </div>
                  <ArrowRight
                    size={14}
                    className="text-gray-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all mt-1 flex-shrink-0"
                  />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 leading-snug">
                  {u.name}
                </h3>
                {(u.city || u.country) && (
                  <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                    <MapPin size={10} />{" "}
                    {[u.city, u.country].filter(Boolean).join(", ")}
                  </p>
                )}
                <div className="flex gap-2 mt-4">
                  <span className="bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1 text-xs text-gray-600">
                    {u.program_count || 0} programs
                  </span>
                  <span className="bg-gray-50 border border-gray-100 rounded-full px-2.5 py-1 text-xs text-gray-600">
                    {u.paper_count || 0} papers
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddUniversityModal
          onClose={() => setShowAdd(false)}
          onSuccess={() => {
            setShowAdd(false);
            qc.invalidateQueries({ queryKey: ["universities"] });
          }}
        />
      )}
      <Footer />
    </div>
  );
}

function AddUniversityModal({ onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState(null);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, country, city }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess,
    onError: (err) => setError(err.message),
  });

  return (
    <div className="fixed inset-0 bg-gray-900/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            Add a university
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
              placeholder="e.g. Anna University"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                placeholder="Chennai"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Country
              </label>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1"
                placeholder="India"
              />
            </div>
          </div>
          <p className="text-xs text-gray-400">
            Reviewed by admins before going live.
          </p>
          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={!name.trim() || mutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl px-4 py-2"
          >
            {mutation.isPending ? "Adding…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}
