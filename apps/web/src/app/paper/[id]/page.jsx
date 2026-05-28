import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import {
  ChevronRight,
  Eye,
  Calendar,
  Bookmark,
  Flag,
  Play,
  MessageSquare,
  Send,
  Lock,
  Crown,
} from "lucide-react";

export default function PaperDetailPage({ params }) {
  const paperId = parseInt(params.id, 10);
  const { data: user } = useUser();
  const qc = useQueryClient();
  const [showReport, setShowReport] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["paper", paperId],
    queryFn: async () => {
      const r = await fetch(`/api/papers/${paperId}`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const { data: premiumData } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => {
      const r = await fetch("/api/me/premium-status");
      if (!r.ok) return { isPremium: false };
      return r.json();
    },
    enabled: !!user,
  });

  const { data: comments } = useQuery({
    queryKey: ["comments", paperId],
    queryFn: async () => {
      const r = await fetch(`/api/papers/${paperId}/comments`);
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (data?.bookmarked) {
        await fetch(`/api/bookmarks?paperId=${paperId}`, { method: "DELETE" });
      } else {
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paperId }),
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["paper", paperId] }),
  });

  const paper = data?.paper;
  if (isLoading || !paper) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="h-40 bg-white border border-gray-200 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const isPending = paper.status === "pending_review";
  const isRejected = paper.status === "rejected";
  const title =
    paper.title ||
    `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`;

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <nav className="text-xs text-gray-500 mb-4 flex items-center gap-1 flex-wrap">
          <a href="/browse" className="hover:text-gray-700">
            Browse
          </a>
          <ChevronRight size={12} />
          <a href={`/c/${paper.course_id}`} className="hover:text-gray-700">
            {paper.course_code} {paper.course_name}
          </a>
          <ChevronRight size={12} />
          <span className="text-gray-700 truncate">{title}</span>
        </nav>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <div className="text-xs font-medium text-gray-500 mb-1">
                {paper.university_name}
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight">
                {title}
              </h1>
              {paper.notes && (
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  {paper.notes}
                </p>
              )}
              <div className="flex flex-wrap gap-2 mt-4">
                <Pill>
                  <Calendar size={11} /> {paper.year}
                </Pill>
                <Pill>Sem {paper.semester}</Pill>
                <Pill>{paper.exam_type_name}</Pill>
                <Pill>
                  <Eye size={11} /> {paper.view_count || 0} views
                </Pill>
                {paper.page_count && <Pill>{paper.page_count} pages</Pill>}
                {isPending && (
                  <Pill variant="status" dotColor="#F59E0B">
                    Pending review
                  </Pill>
                )}
                {isRejected && (
                  <Pill variant="status" dotColor="#EF4444">
                    Rejected
                  </Pill>
                )}
                {paper.status === "approved" && (
                  <Pill variant="status" dotColor="#10B981">
                    Approved
                  </Pill>
                )}
              </div>
              <div className="mt-4 text-xs text-gray-500">
                Uploaded by{" "}
                <a
                  href={`/profile/${paper.uploader_user_id}`}
                  className="text-gray-700 hover:underline font-medium"
                >
                  {paper.uploader_name || "Anonymous"}
                </a>
              </div>
            </div>
            {user && (
              <div className="flex gap-2">
                <button
                  onClick={() => bookmarkMutation.mutate()}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-md transition-colors ${
                    data.bookmarked
                      ? "bg-blue-50 text-blue-600"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                  aria-label="Bookmark"
                >
                  <Bookmark
                    size={16}
                    fill={data.bookmarked ? "currentColor" : "none"}
                  />
                </button>
                <button
                  onClick={() => setShowReport(true)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  aria-label="Report"
                >
                  <Flag size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            {!user ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <Lock size={14} /> Sign in to view this paper
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Watch a short ad to unlock — or skip ads with Premium.
                  </div>
                </div>
                <a
                  href="/account/signin"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-4 py-2"
                >
                  Sign in
                </a>
              </div>
            ) : isPending ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                <div className="text-sm font-semibold text-gray-900">
                  Awaiting peer review
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  This paper needs 3 approval votes from students at the same
                  university before it goes live.
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Current: {paper.approval_votes_count || 0} approve ·{" "}
                  {paper.rejection_votes_count || 0} reject
                </div>
              </div>
            ) : isRejected ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 text-sm text-gray-600">
                This paper was rejected by peer review.
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`/paper/${paperId}/view`}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-4 py-2.5"
                >
                  <Play size={14} />{" "}
                  {premiumData?.isPremium ? "Open paper" : "Watch ad to unlock"}
                </a>
                {!premiumData?.isPremium && (
                  <a
                    href="/premium"
                    className="inline-flex items-center gap-1.5 text-sm text-blue-600 font-medium px-3 py-2 rounded-md hover:bg-blue-50"
                  >
                    <Crown size={14} /> Skip ads with Premium
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Comments */}
        <div className="mt-8">
          <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MessageSquare size={16} /> Discussion
            <Pill>{(comments?.comments || []).length}</Pill>
          </h2>
          {user && (
            <CommentComposer
              paperId={paperId}
              onPosted={() =>
                qc.invalidateQueries({ queryKey: ["comments", paperId] })
              }
            />
          )}
          <div className="mt-4 space-y-3">
            {(comments?.comments || []).length === 0 ? (
              <div className="text-sm text-gray-500 py-4">
                No comments yet. Be the first to start the discussion.
              </div>
            ) : (
              comments.comments.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="text-sm font-medium text-gray-900">
                      {c.author_name || "Student"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(c.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {c.body}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showReport && (
        <ReportModal paperId={paperId} onClose={() => setShowReport(false)} />
      )}
      <Footer />
    </div>
  );
}

function CommentComposer({ paperId, onPosted }) {
  const [text, setText] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      const r = await fetch(`/api/papers/${paperId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bodyText: text }),
      });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      setText("");
      onPosted();
    },
  });
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder="Share your thoughts or ask a question…"
        className="w-full text-sm placeholder:text-gray-400 focus:outline-none resize-none"
      />
      <div className="flex justify-end">
        <button
          onClick={() => mutation.mutate()}
          disabled={!text.trim() || mutation.isPending}
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-3 py-1.5"
        >
          <Send size={12} /> Post
        </button>
      </div>
    </div>
  );
}

function ReportModal({ paperId, onClose }) {
  const [reason, setReason] = useState("incorrect_metadata");
  const [details, setDetails] = useState("");
  const [done, setDone] = useState(false);
  const reasons = [
    { value: "incorrect_metadata", label: "Wrong year / semester / course" },
    { value: "duplicate", label: "Duplicate of another paper" },
    { value: "low_quality", label: "Poor scan / illegible" },
    { value: "copyright", label: "Copyright concern" },
    { value: "other", label: "Other" },
  ];
  const mutation = useMutation({
    mutationFn: async () => {
      const r = await fetch(`/api/papers/${paperId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, details }),
      });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => setDone(true),
  });
  return (
    <div className="fixed inset-0 bg-gray-900/40 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-gray-200 w-full max-w-md shadow-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">
            Report this paper
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            ×
          </button>
        </div>
        {done ? (
          <div className="p-5 text-center">
            <p className="text-sm text-gray-700">
              Thanks — our team will review this shortly.
            </p>
            <button
              onClick={onClose}
              className="mt-4 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="p-5 space-y-3">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
                >
                  {reasons.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  Details (optional)
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                />
              </div>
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
                disabled={mutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-3 py-2"
              >
                Submit report
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
