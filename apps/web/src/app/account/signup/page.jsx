import { useState } from "react";
import useAuth from "@/utils/useAuth";
import {
  UserPlus,
  Wallet,
  GraduationCap,
  BookOpen,
  ShieldCheck,
} from "lucide-react";

const ERROR_MESSAGES = {
  CredentialsSignin:
    "This email may already be registered. Try signing in instead.",
  OAuthSignin: "Could not start sign-up. Please try again.",
  OAuthCallback: "Sign-up failed during redirect. Please try again.",
  EmailCreateAccount: "This email can't be used. It may already be registered.",
  OAuthAccountNotLinked:
    "This account is linked to a different sign-in method.",
  AccessDenied: "You don't have permission to sign up.",
  Configuration: "Sign-up is unavailable right now. Please try later.",
  Default: "Something went wrong. Please try again.",
};

const features = [
  { icon: GraduationCap, text: "Millions of past papers organized by course" },
  { icon: BookOpen, text: "CAT 1, CAT 2, Term End and more" },
  { icon: Wallet, text: "Earn 40% revenue on every paper you upload" },
  { icon: ShieldCheck, text: "Peer-reviewed quality — duplicates blocked" },
];

export default function SignUpPage() {
  const { signUpWithCredentials, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState(
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("ref") || ""
      : "",
  );
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const callbackUrl =
    typeof window !== "undefined"
      ? new URL(window.location.href).searchParams.get("callbackUrl") ||
        "/onboarding"
      : "/onboarding";

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      if (referral.trim()) {
        try {
          localStorage.setItem(
            "unipaper_pending_referral",
            referral.trim().toUpperCase(),
          );
        } catch {}
      }
      await signUpWithCredentials({
        email,
        password,
        callbackUrl,
        redirect: true,
      });
    } catch (err) {
      setError(ERROR_MESSAGES[err?.message] || ERROR_MESSAGES.Default);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex font-inter">
      <style jsx global>{`
        @keyframes slideUp { from { opacity:0;transform:translateY(20px);} to { opacity:1;transform:translateY(0);} }
        @keyframes spinAnim { to { transform: rotate(360deg); } }
        .su-anim { animation: slideUp 0.5s cubic-bezier(.22,1,.36,1) both; }
        .su-d1 { animation-delay:0.05s; } .su-d2 { animation-delay:0.1s; } .su-d3 { animation-delay:0.18s; }
        .feat-row { animation: slideUp 0.45s cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      {/* Left branding */}
      <div className="hidden lg:flex flex-col justify-between bg-[#0d1117] text-white p-12 w-[46%] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600/20 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <a href="/" className="flex items-center gap-2.5 mb-14">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">
              U
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Unipaper
            </span>
          </a>
          <h2 className="text-[2rem] font-semibold tracking-tight leading-tight">
            Join thousands of students already earning.
          </h2>
          <p className="text-sm text-gray-400 mt-3 leading-relaxed">
            Upload a paper, watch it earn every time someone views it.
          </p>
          <div className="mt-10 space-y-4">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="feat-row flex items-center gap-3"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div className="w-8 h-8 rounded-md bg-white/8 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={14} className="text-blue-400" />
                  </div>
                  <span className="text-sm text-gray-300">{f.text}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
            <div className="text-2xl font-semibold">40%</div>
            <div className="text-xs text-gray-400 mt-1">Goes to uploaders</div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
            <div className="text-2xl font-semibold">Free</div>
            <div className="text-xs text-gray-400 mt-1">To join & browse</div>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-10 py-12">
        <div className="w-full max-w-sm su-anim">
          <div className="lg:hidden mb-8 text-center">
            <a href="/" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
                U
              </div>
              <span className="font-semibold text-gray-900">Unipaper</span>
            </a>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Create your account
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Free forever. Start browsing immediately.
          </p>

          <button
            onClick={() => signInWithGoogle({ callbackUrl, redirect: true })}
            className="su-anim su-d1 mt-7 w-full flex items-center justify-center gap-3 border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
                fill="#4285F4"
              />
              <path
                d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
                fill="#34A853"
              />
              <path
                d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z"
                fill="#FBBC05"
              />
              <path
                d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58Z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>

          <div className="su-anim su-d2 my-5 flex items-center gap-3">
            <div className="h-px bg-gray-200 flex-1" />
            <span className="text-xs text-gray-400">or with email</span>
            <div className="h-px bg-gray-200 flex-1" />
          </div>

          <form onSubmit={onSubmit} className="su-anim su-d2 space-y-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Password{" "}
                <span className="text-gray-400 font-normal">(min 6 chars)</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1.5 block">
                Referral code{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <input
                value={referral}
                onChange={(e) => setReferral(e.target.value.toUpperCase())}
                placeholder="UPAB12CD"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400 font-mono tracking-wider"
              />
              <p className="text-xs text-gray-400 mt-1">
                Both you and your friend get 7 days of Premium free.
              </p>
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3.5 py-2.5">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg px-4 py-2.5 flex items-center justify-center gap-2 mt-1 transition-colors"
            >
              {loading ? (
                <span
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  style={{ animation: "spinAnim 0.7s linear infinite" }}
                />
              ) : (
                <UserPlus size={14} />
              )}
              {loading ? "Creating…" : "Create free account"}
            </button>
          </form>

          <p className="su-anim su-d3 mt-5 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <a
              href={`/account/signin${typeof window !== "undefined" ? window.location.search : ""}`}
              className="text-blue-600 font-semibold hover:underline"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
