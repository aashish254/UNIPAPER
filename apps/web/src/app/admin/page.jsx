import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import {
  Shield,
  Check,
  X,
  ExternalLink,
  Loader2,
  RefreshCw,
} from "lucide-react";

// spinner animation is handled via <style jsx global> in the root return below

export default function AdminPage() {
  const { data: user, loading } = useUser();
  const qc = useQueryClient();
  const [tab, setTab] = useState("universities");
  const [bootstrapDone, setBootstrapDone] = useState(false);

  const spinStyle = { animation: "adminSpin 0.7s linear infinite" };

  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const r = await fetch("/api/me/profile");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
    enabled: !!user,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-queue"],
    queryFn: async () => {
      const r = await fetch("/api/admin/queue");
      if (!r.ok) throw new Error(r.status === 403 ? "forbidden" : "Failed");
      return r.json();
    },
    enabled: !!meData?.isAdmin,
  });

  const { data: withdrawalsData } = useQuery({
    queryKey: ["admin-withdrawals"],
    queryFn: async () => (await fetch("/api/admin/withdrawals")).json(),
    enabled: !!meData?.isAdmin,
  });

  const action = useMutation({
    mutationFn: async ({ kind, entity, id }) => {
      await fetch(`/api/admin/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-queue"] }),
  });

  const bootstrap = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/admin/grant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || `Error ${r.status}`);
      }
      return r.json();
    },
    onSuccess: () => {
      setBootstrapDone(true);
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["admin-queue"] });
    },
  });

  if (loading || meLoading) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="flex items-center justify-center py-32">
          <Loader2 size={24} className="text-gray-400 animate-spin" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <Shield size={36} className="text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-semibold text-gray-900">
            Sign in required
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            You must be signed in to access the admin panel.
          </p>
          <a
            href="/account/signin?callbackUrl=/admin"
            className="mt-5 inline-flex bg-blue-600 text-white text-sm font-semibold rounded-xl px-4 py-2.5"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  if (!meData?.isAdmin) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-xl mx-auto px-4 py-16">
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <Shield size={40} className="text-gray-300 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900">
              Admin bootstrap
            </h1>
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">
              Click below to make your account an admin. You are signed in as{" "}
              <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-700">
                {user.email}
              </span>
            </p>

            {bootstrapDone ? (
              <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-5">
                <div className="flex items-center justify-center gap-2 text-green-700 font-semibold mb-2">
                  <Check size={16} /> Admin access granted!
                </div>
                <p className="text-xs text-green-600 mb-4">
                  Your account now has admin privileges.
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg px-4 py-2"
                >
                  <RefreshCw size={14} /> Load admin panel
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => bootstrap.mutate()}
                  disabled={bootstrap.isPending}
                  className="mt-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl px-4 py-2.5"
                >
                  {bootstrap.isPending ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Granting…
                    </>
                  ) : (
                    <>
                      <Shield size={14} /> Bootstrap admin access
                    </>
                  )}
                </button>
                {bootstrap.isError && (
                  <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {bootstrap.error?.message}
                  </div>
                )}
              </>
            )}

            <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-left">
              <div className="text-xs font-semibold text-amber-800 mb-1">
                ⚠ Security note
              </div>
              <p className="text-xs text-amber-700 leading-relaxed">
                This bootstrap route is open to any signed-in user. Once your
                admin account is set up, you should delete{" "}
                <span className="font-mono bg-amber-100 px-1 rounded">
                  /api/admin/grant/route.js
                </span>{" "}
                from your project to prevent others from promoting themselves.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: "universities",
      label: "Universities",
      items: data?.universities || [],
    },
    { id: "programs", label: "Programs", items: data?.programs || [] },
    { id: "courses", label: "Courses", items: data?.courses || [] },
    { id: "papers", label: "Papers", items: data?.papers || [] },
    { id: "reports", label: "Reports", items: data?.reports || [] },
    {
      id: "withdrawals",
      label: "Withdrawals",
      items: withdrawalsData?.withdrawals || [],
    },
    {
      id: "screenshots",
      label: "Screenshots",
      items: data?.screenshotEvents || [],
    },
  ];

  const activeItems = tabs.find((t) => t.id === tab)?.items || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Shield size={24} /> Admin panel
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Approve content, handle reports, and process payouts.
        </p>

        <div className="mt-6 border-b border-gray-200 overflow-x-auto">
          <div className="flex gap-6 min-w-max">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`text-sm pb-3 -mb-[1px] border-b-2 whitespace-nowrap ${tab === t.id ? "text-gray-900 font-medium border-blue-600" : "text-gray-500 border-transparent hover:text-gray-700"}`}
              >
                {t.label}{" "}
                <span className="text-gray-400">({t.items.length})</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-16 bg-white border border-gray-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          ) : activeItems.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
              Nothing here.
            </div>
          ) : (
            <div className="space-y-2">
              {activeItems.map((item) => (
                <AdminRow
                  key={`${tab}-${item.id}`}
                  tab={tab}
                  item={item}
                  action={action}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}

function AdminRow({ tab, item, action }) {
  const entityMap = {
    universities: "university",
    programs: "program",
    courses: "course",
    papers: "paper",
    reports: "report",
  };
  const entity = entityMap[tab];

  if (tab === "withdrawals") {
    return <WithdrawalRow item={item} />;
  }
  if (tab === "screenshots") {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex justify-between">
        <div>
          <div className="text-sm font-medium text-gray-900">
            {item.user_name || item.user_id}
          </div>
          <div className="text-xs text-gray-500">
            Paper #{item.paper_id} · {item.platform} ·{" "}
            {new Date(item.detected_at).toLocaleString()}
          </div>
        </div>
      </div>
    );
  }

  let title = "";
  let subtitle = "";
  let link = null;
  if (tab === "universities") {
    title = item.name;
    subtitle = [item.city, item.country].filter(Boolean).join(", ");
  }
  if (tab === "programs") {
    title = item.name;
    subtitle = `${item.university_name} · ${item.degree_type || ""}`;
  }
  if (tab === "courses") {
    title = `${item.code} · ${item.name}`;
    subtitle = `${item.university_name} · ${item.program_name}`;
  }
  if (tab === "papers") {
    title =
      item.title ||
      `${item.course_code} · ${item.exam_type_name} · ${item.year}`;
    subtitle = `Uploader: ${item.uploader_name || item.uploader_user_id}`;
    link = `/paper/${item.id}`;
  }
  if (tab === "reports") {
    title = `Report: ${item.reason}`;
    subtitle = `${item.details || ""} (Paper #${item.paper_id})`;
    link = `/paper/${item.paper_id}`;
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-gray-900 truncate">
          {title}
        </div>
        <div className="text-xs text-gray-500 mt-0.5">{subtitle}</div>
      </div>
      <div className="flex gap-2">
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 bg-white border border-gray-200 text-gray-700 text-sm rounded-md px-2.5 py-1.5 hover:bg-gray-50"
          >
            <ExternalLink size={12} />
          </a>
        )}
        <button
          onClick={() => action.mutate({ kind: "reject", entity, id: item.id })}
          className="inline-flex items-center gap-1 bg-white border border-gray-200 text-gray-700 text-sm rounded-md px-2.5 py-1.5 hover:bg-red-50 hover:text-red-600"
        >
          <X size={14} /> Reject
        </button>
        <button
          onClick={() =>
            action.mutate({ kind: "approve", entity, id: item.id })
          }
          className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-md px-2.5 py-1.5"
        >
          <Check size={14} /> Approve
        </button>
      </div>
    </div>
  );
}

function WithdrawalRow({ item }) {
  const qc = useQueryClient();
  const process = useMutation({
    mutationFn: async (status) => {
      await fetch(`/api/admin/withdrawals/${item.id}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-withdrawals"] }),
  });
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-sm font-semibold text-gray-900">
          ${(item.amount_cents / 100).toFixed(2)} ·{" "}
          {item.user_name || item.user_id}
        </div>
        <div className="text-xs text-gray-500 mt-0.5">
          {item.payout_method}: {item.payout_details}
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <Pill
          variant="status"
          dotColor={
            item.status === "paid"
              ? "#10B981"
              : item.status === "rejected"
                ? "#EF4444"
                : "#F59E0B"
          }
        >
          {item.status}
        </Pill>
        {item.status === "requested" && (
          <>
            <button
              onClick={() => process.mutate("rejected")}
              className="text-sm text-gray-700 bg-white border border-gray-200 rounded-md px-2.5 py-1.5 hover:bg-red-50 hover:text-red-600"
            >
              Reject
            </button>
            <button
              onClick={() => process.mutate("paid")}
              className="text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md px-2.5 py-1.5"
            >
              Mark paid
            </button>
          </>
        )}
      </div>
    </div>
  );
}
