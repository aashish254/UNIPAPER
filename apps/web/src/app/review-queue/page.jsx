import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { ThumbsUp, ThumbsDown, Eye } from "lucide-react";

export default function ReviewQueuePage() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["review-queue"],
    queryFn: async () => (await fetch("/api/review-queue")).json(),
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">
            Sign in to review papers
          </h1>
          <a
            href="/account/signin?callbackUrl=/review-queue"
            className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  const papers = data?.papers || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
          Peer review queue
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Help approve papers from your university. Earn reputation for every
          vote.
        </p>

        {data?.message && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
            {data.message} —{" "}
            <a href="/me" className="underline font-medium">
              Set it here
            </a>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-24 bg-white border border-gray-200 rounded-xl animate-pulse"
              />
            ))
          ) : papers.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
              Nothing to review right now. Check back soon.
            </div>
          ) : (
            papers.map((p) => (
              <ReviewCard
                key={p.id}
                paper={p}
                onVote={() =>
                  qc.invalidateQueries({ queryKey: ["review-queue"] })
                }
              />
            ))
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

function ReviewCard({ paper, onVote }) {
  const [error, setError] = useState(null);
  const vote = useMutation({
    mutationFn: async (v) => {
      const r = await fetch(`/api/papers/${paper.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: v }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess: onVote,
    onError: (err) => setError(err.message),
  });
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-900">
            {paper.title ||
              `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`}
          </h3>
          <div className="text-xs text-gray-500 mt-0.5">
            Uploaded by {paper.uploader_name || "Student"}
          </div>
          <div className="flex gap-2 mt-2 flex-wrap">
            <Pill>{paper.course_code}</Pill>
            <Pill>{paper.year}</Pill>
            <Pill>Sem {paper.semester}</Pill>
            <Pill>{paper.exam_type_name}</Pill>
            <Pill variant="status" dotColor="#10B981">
              {paper.approval_votes_count || 0}/3 approves
            </Pill>
          </div>
          {paper.notes && (
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              {paper.notes}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <a
            href={paper.file_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-md px-3 py-2 hover:bg-gray-50"
          >
            <Eye size={14} /> Preview
          </a>
          <button
            onClick={() => vote.mutate("reject")}
            disabled={vote.isPending}
            className="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-md px-3 py-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          >
            <ThumbsDown size={14} /> Reject
          </button>
          <button
            onClick={() => vote.mutate("approve")}
            disabled={vote.isPending}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-2"
          >
            <ThumbsUp size={14} /> Approve
          </button>
        </div>
      </div>
      {error && (
        <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </div>
      )}
    </div>
  );
}
