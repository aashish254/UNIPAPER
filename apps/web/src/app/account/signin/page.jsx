import { useState } from "react";
import useAuth from "@/utils/useAuth";
import {
  LogIn,
  BookOpen,
  GraduationCap,
  Wallet,
  ShieldCheck,
} from "lucide-react";

const ERROR_MESSAGES = {
  CredentialsSignin: "Incorrect email or password. Please try again.",
  OAuthSignin: "Could not start sign-in. Please try again.",
  OAuthCallback: "Sign-in failed during redirect. Please try again.",
  OAuthAccountNotLinked: "This email uses a different sign-in method.",
  AccessDenied: "You don't have permission to sign in.",
  Configuration: "Sign-in is unavailable right now. Please try later.",
  Default: "Something went wrong. Please try again.",
};

const features = [
  { icon: GraduationCap, text: "Millions of past papers organized by course" },
  { icon: BookOpen, text: "CAT 1, CAT 2, Term End and more" },
  { icon: Wallet, text: "Earn 40% revenue on every paper you upload" },
  { icon: ShieldCheck, text: "Peer-reviewed quality — duplicates blocked" },
];

export default function SignInPage() {
  const { signInWithCredentials, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const callbackUrl =
    typeof window !== "undefined"
      ? new URL(window.location.href).searchParams.get("callbackUrl") || "/"
      : "/";

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signInWithCredentials({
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
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .anim-slide { animation: slideUp 0.55s cubic-bezier(.22,1,.36,1) both; }
        .anim-fade  { animation: fadeIn 0.4s ease both; }
        .anim-delay-1 { animation-delay: 0.05s; }
        .anim-delay-2 { animation-delay: 0.12s; }
        .anim-delay-3 { animation-delay: 0.2s; }
        .anim-delay-4 { animation-delay: 0.28s; }
        .feature-row { animation: slideUp 0.5s cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between bg-[#111827] text-white p-12 w-[46%] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10">
          <a href="/" className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
              U
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Unipaper
            </span>
          </a>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight leading-snug mb-2">
              Find any past paper.
              <br />
              Earn while you share.
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              The crowdsourced exam paper library built by students, for
              students.
            </p>
          </div>
          <div className="mt-10 space-y-4">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="feature-row flex items-center gap-3"
                  style={{ animationDelay: `${i * 0.08}s` }}
                >
                  <div className="w-8 h-8 rounded-md bg-white/10 flex items-center justify-center flex-shrink-0">
                    <Icon size={15} className="text-blue-400" />
                  </div>
                  <span className="text-sm text-gray-300">{f.text}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative z-10">
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <p className="text-sm text-gray-300 leading-relaxed italic">
              "I found all 4 years of my course papers in one place. It's
              insane."
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-semibold">
                R
              </div>
              <div>
                <div className="text-xs font-medium text-white">Rahul K.</div>
                <div className="text-xs text-gray-500">
                  B.Tech CSE · Anna University
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 sm:px-10 py-12">
        <div className="w-full max-w-sm anim-slide">
          <div className="lg:hidden mb-8 text-center">
            <a href="/" className="inline-flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
                U
              </div>
              <span className="font-semibold text-gray-900">Unipaper</span>
            </a>
          </div>

          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Sign in to unlock papers and track earnings.
          </p>

          <button
            onClick={() => signInWithGoogle({ callbackUrl, redirect: true })}
            className="anim-slide anim-delay-1 mt-7 w-full flex items-center justify-center gap-3 border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path
                d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z"
                fill="#4285F4"
              />
              <path
                d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z"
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

          <div className="anim-slide anim-delay-2 my-6 flex items-center gap-3">
            <div className="h-px bg-gray-200 flex-1" />
            <span className="text-xs text-gray-400">
              or continue with email
            </span>
            <div className="h-px bg-gray-200 flex-1" />
          </div>

          <form
            onSubmit={onSubmit}
            className="anim-slide anim-delay-2 space-y-3"
          >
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
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400 transition-shadow"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-gray-600">
                  Password
                </label>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 placeholder:text-gray-400 transition-shadow"
              />
            </div>

            {error && (
              <div className="anim-fade bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3.5 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg px-4 py-2.5 transition-colors flex items-center justify-center gap-2 mt-1"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <LogIn size={14} />
              )}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="anim-slide anim-delay-3 mt-6 text-center text-sm text-gray-500">
            New to Unipaper?{" "}
            <a
              href={`/account/signup${typeof window !== "undefined" ? window.location.search : ""}`}
              className="text-blue-600 font-semibold hover:underline"
            >
              Create a free account
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
