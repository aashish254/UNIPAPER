import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import TopNav from "@/components/TopNav";
import useUser from "@/utils/useUser";
import { ArrowRight, GraduationCap } from "lucide-react";

export default function OnboardingPage() {
  const { data: user, loading } = useUser();
  const [universityId, setUniversityId] = useState("");
  const [programId, setProgramId] = useState("");
  const [year, setYear] = useState(1);
  const [semester, setSemester] = useState(1);
  const [referralCode, setReferralCode] = useState("");
  const [step, setStep] = useState(1);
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

  const saveProfile = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universityId: universityId ? parseInt(universityId, 10) : null,
          programId: programId ? parseInt(programId, 10) : null,
          currentYear: year,
          currentSemester: semester,
        }),
      });
      if (!r.ok) throw new Error("Failed");
    },
  });

  const applyReferral = useMutation({
    mutationFn: async () => {
      if (!referralCode.trim()) return;
      const r = await fetch("/api/referrals/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referralCode: referralCode.trim() }),
      });
      const data = await r.json();
      if (!r.ok && r.status !== 409)
        throw new Error(data.error || "Invalid code");
    },
  });

  const finish = async () => {
    try {
      setError(null);
      await saveProfile.mutateAsync();
      if (referralCode.trim()) {
        try {
          await applyReferral.mutateAsync();
        } catch (e) {
          /* non-fatal */
        }
      }
      window.location.href = "/browse";
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!loading && !user)
      window.location.href = "/account/signin?callbackUrl=/onboarding";
  }, [loading, user]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white font-inter">
      <TopNav />
      <div className="max-w-xl mx-auto px-4 py-10">
        <Pill>Step {step} of 2</Pill>
        <h1 className="text-3xl font-semibold text-gray-900 tracking-tight mt-3 flex items-center gap-2">
          <GraduationCap size={24} /> Welcome to Unipaper
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Tell us about your studies — we'll personalize your feed.
        </p>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6 space-y-3">
          {step === 1 ? (
            <>
              <Select
                label="University"
                value={universityId}
                onChange={setUniversityId}
                options={(uniData?.universities || []).map((u) => ({
                  value: u.id,
                  label: u.name,
                }))}
              />
              <Select
                label="Program"
                value={programId}
                onChange={setProgramId}
                options={(progData?.programs || []).map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
                disabled={!universityId}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Current year
                  </label>
                  <select
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        Year {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    Current semester
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        Sem {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                Referral code (optional)
              </label>
              <input
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md"
                placeholder="UPAB12CD"
              />
              <p className="text-xs text-gray-500">
                If a friend referred you, paste their code to get 7 days of
                Premium free for both of you.
              </p>
            </>
          )}
          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
              {error}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-between">
          {step === 2 ? (
            <button
              onClick={() => setStep(1)}
              className="text-sm text-gray-600 px-3 py-2"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          {step === 1 ? (
            <button
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              Continue <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={finish}
              disabled={saveProfile.isPending}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              Finish <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Pill({ children }) {
  return (
    <span className="bg-white border border-gray-200 rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5">
      {children}
    </span>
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
