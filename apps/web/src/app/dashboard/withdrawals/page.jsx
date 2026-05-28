import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Pill from "@/components/Pill";
import useUser from "@/utils/useUser";

export default function WithdrawalsPage() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("upi");
  const [details, setDetails] = useState("");
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);

  const { data: earnings } = useQuery({
    queryKey: ["earnings"],
    queryFn: async () => (await fetch("/api/me/earnings")).json(),
    enabled: !!user,
  });
  const { data: history } = useQuery({
    queryKey: ["withdrawals"],
    queryFn: async () => (await fetch("/api/withdrawals")).json(),
    enabled: !!user,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      setError(null);
      const cents = Math.round(parseFloat(amount) * 100);
      const r = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountCents: cents,
          payoutMethod: method,
          payoutDetails: details,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess: () => {
      setOk(true);
      setAmount("");
      setDetails("");
      qc.invalidateQueries({ queryKey: ["earnings"] });
      qc.invalidateQueries({ queryKey: ["withdrawals"] });
    },
    onError: (err) => setError(err.message),
  });

  const balance = earnings?.profile?.availableBalanceCents || 0;

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">
          Withdrawals
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Cash out your earnings. Manually processed within 3–5 business days in
          v1.
        </p>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-medium text-gray-500">
                Available balance
              </div>
              <div className="text-2xl font-semibold text-gray-900 tracking-tight mt-0.5">
                ${(balance / 100).toFixed(2)}
              </div>
            </div>
            <Pill variant="status" dotColor="#10B981">
              Real-time
            </Pill>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Amount (USD)
              </label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                step="0.01"
                min="5"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                placeholder="5.00"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Payout method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
              >
                <option value="upi">UPI</option>
                <option value="paypal">PayPal</option>
                <option value="bank">Bank transfer</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Payout details
              </label>
              <input
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                placeholder={
                  method === "upi"
                    ? "yourname@upi"
                    : method === "paypal"
                      ? "email@example.com"
                      : "Account / IFSC / Name"
                }
              />
            </div>
          </div>
          {error && (
            <div className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}
          {ok && (
            <div className="mt-3 text-xs text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">
              Withdrawal requested — we'll process it shortly.
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => mutation.mutate()}
              disabled={!amount || !details || mutation.isPending}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              {mutation.isPending ? "Submitting…" : "Request withdrawal"}
            </button>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-base font-semibold text-gray-900 mb-3">
            History
          </h2>
          {!history?.withdrawals?.length ? (
            <div className="text-sm text-gray-500 py-4">
              No withdrawals yet.
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
              {history.withdrawals.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      ${(w.amount_cents / 100).toFixed(2)} · {w.payout_method}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(w.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Pill
                    variant="status"
                    dotColor={
                      w.status === "paid"
                        ? "#10B981"
                        : w.status === "rejected"
                          ? "#EF4444"
                          : "#F59E0B"
                    }
                  >
                    {w.status}
                  </Pill>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
