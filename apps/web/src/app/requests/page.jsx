import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Plus, X, Megaphone, Coins } from "lucide-react";

export default function RequestsPage() {
  const { data: user } = useUser();
  const [showNew, setShowNew] = useState(false);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["paper-requests"],
    queryFn: async () =>
      (await fetch("/api/paper-requests?status=open")).json(),
  });
  const requests = data?.requests || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
              <Megaphone size={24} /> Paper requests
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Need a paper that doesn't exist yet? Post a bounty — the first
              uploader gets credits.
            </p>
          </div>
          {user && (
            <button
              onClick={() => setShowNew(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-3 py-2"
            >
              <Plus size={16} /> Post request
            </button>
          )}
        </div>

        {requests.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <Megaphone size={28} className="text-gray-400 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-gray-900">
              No open requests
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Be the first to ask for a paper your peers are also looking for.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {r.course_code} · {r.course_name}
                    </h3>
                    <div className="text-xs text-gray-500 mt-1">
                      Requested by {r.requester_name || "Student"} ·{" "}
                      {new Date(r.created_at).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      <Pill>{r.year}</Pill>
                      {r.semester && <Pill>Sem {r.semester}</Pill>}
                      {r.exam_type_name && <Pill>{r.exam_type_name}</Pill>}
                      {r.bounty_credits > 0 && (
                        <Pill variant="status" dotColor="#F59E0B">
                          <Coins size={11} /> {r.bounty_credits} credits
                        </Pill>
                      )}
                    </div>
                    {r.details && (
                      <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                        {r.details}
                      </p>
                    )}
                  </div>
                  <a
                    href={`/upload?courseId=${r.course_id}`}
                    className="bg-blue-50 text-blue-600 text-sm font-medium rounded-md px-3 py-2 hover:bg-blue-100"
                  >
                    Fulfill
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showNew && (
        <NewRequestModal
          onClose={() => setShowNew(false)}
          onSuccess={() => {
            setShowNew(false);
            qc.invalidateQueries({ queryKey: ["paper-requests"] });
          }}
        />
      )}
      <Footer />
    </div>
  );
}

function NewRequestModal({ onClose, onSuccess }) {
  const [universityId, setUniversityId] = useState("");
  const [programId, setProgramId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [examTypeId, setExamTypeId] = useState("");
  const [bounty, setBounty] = useState(0);
  const [details, setDetails] = useState("");
  const [error, setError] = useState(null);

  const { data: uniData } = useQuery({
    queryKey: ["universities-all"],
    queryFn: async () => (await fetch("/api/universities")).json(),
  });
  const { data: progData } = useQuery({
    queryKey: ["programs", universityId],
    queryFn: async () =>
      (await fetch(`/api/universities/${universityId}/programs`)).json(),
    enabled: !!universityId,
  });
  const { data: courseData } = useQuery({
    queryKey: ["courses", programId],
    queryFn: async () =>
      (await fetch(`/api/programs/${programId}/courses`)).json(),
    enabled: !!programId,
  });
  const { data: examTypesData } = useQuery({
    queryKey: ["examTypes"],
    queryFn: async () => (await fetch("/api/exam-types")).json(),
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/paper-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: parseInt(courseId, 10),
          examTypeId: examTypeId ? parseInt(examTypeId, 10) : null,
          year: parseInt(year, 10),
          bountyCredits: bounty,
          details,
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
      <div className="bg-white rounded-xl border border-gray-200 w-full max-w-md shadow-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-base font-semibold text-gray-900">
            Post a request
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <Select
            label="University"
            value={universityId}
            onChange={(v) => {
              setUniversityId(v);
              setProgramId("");
              setCourseId("");
            }}
            options={(uniData?.universities || []).map((u) => ({
              value: u.id,
              label: u.name,
            }))}
          />
          <Select
            label="Program"
            value={programId}
            onChange={(v) => {
              setProgramId(v);
              setCourseId("");
            }}
            options={(progData?.programs || []).map((p) => ({
              value: p.id,
              label: p.name,
            }))}
            disabled={!universityId}
          />
          <Select
            label="Course"
            value={courseId}
            onChange={setCourseId}
            options={(courseData?.courses || []).map((c) => ({
              value: c.id,
              label: `${c.code} · ${c.name}`,
            }))}
            disabled={!programId}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Exam type (optional)"
              value={examTypeId}
              onChange={setExamTypeId}
              options={(examTypesData?.examTypes || []).map((e) => ({
                value: e.id,
                label: e.name,
              }))}
            />
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Year
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Bounty credits (optional)
            </label>
            <input
              type="number"
              min="0"
              value={bounty}
              onChange={(e) => setBounty(parseInt(e.target.value || "0", 10))}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              Details
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
              placeholder="Anything specific?"
            />
          </div>
          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}
        </div>
        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 px-3 py-2 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={!courseId || mutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-2"
          >
            Post
          </button>
        </div>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options, disabled }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 mb-1 block">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white disabled:bg-gray-50 disabled:text-gray-400"
      >
        <option value="">— Select —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
