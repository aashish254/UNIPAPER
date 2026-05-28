import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";
import { Bell, CheckCheck } from "lucide-react";

const TYPE_LABELS = {
  paper_approved: "Your paper was approved",
  paper_rejected: "Your paper was rejected",
  first_view: "First view on your paper",
  new_comment: "New comment on your paper",
  new_paper_in_course: "New paper in a course you follow",
  request_fulfilled: "Your paper request was fulfilled",
  referral_used: "Someone used your referral code",
  withdrawal_update: "Withdrawal update",
};

export default function NotificationsPage() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await fetch("/api/notifications")).json(),
    enabled: !!user,
  });

  const markAll = useMutation({
    mutationFn: async () => {
      await fetch("/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  useEffect(() => {
    if (data?.unreadCount > 0) {
      markAll.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.unreadCount]);

  if (!user) {
    return (
      <div className="min-h-screen bg-white font-inter">
        <TopNav />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">
            Sign in to view notifications
          </h1>
          <a
            href="/account/signin?callbackUrl=/notifications"
            className="mt-4 inline-flex bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            Sign in
          </a>
        </div>
      </div>
    );
  }

  const notifs = data?.notifications || [];

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <Bell size={24} /> Notifications
          </h1>
        </div>
        {notifs.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-12 text-center">
            <CheckCheck size={28} className="text-gray-400 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-gray-900">
              All caught up
            </h3>
            <p className="text-sm text-gray-600 mt-1">No notifications.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
            {notifs.map((n) => (
              <a
                key={n.id}
                href={n.payload?.paperId ? `/paper/${n.payload.paperId}` : "#"}
                className="block p-4 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {TYPE_LABELS[n.type] || n.type}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                  {!n.read_status && (
                    <Pill variant="status" dotColor="#2563EB">
                      New
                    </Pill>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
