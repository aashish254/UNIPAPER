import { useState, useEffect, useRef } from "react";
import TopNav from "@/components/TopNav";
import Footer from "@/components/Footer";
import Ring from "@/components/Ring";
import useUser from "@/utils/useUser";
import {
  Search,
  Upload,
  ShieldCheck,
  Wallet,
  Sparkles,
  ArrowRight,
  FileText,
  GraduationCap,
  BookOpen,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";

function useCountUp(target, duration, started) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!started) return;
    let t0 = null;
    const raf = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [target, duration, started]);
  return val;
}

function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

const STEPS = [
  {
    icon: Search,
    n: "01",
    title: "Find your course",
    desc: "Browse by university → program → semester → exam type. CAT 1, CAT 2, Term End and more.",
  },
  {
    icon: ShieldCheck,
    n: "02",
    title: "Watch a short ad",
    desc: "Unlock any paper instantly. Premium members skip entirely for $4.99/month.",
  },
  {
    icon: Wallet,
    n: "03",
    title: "Earn from uploads",
    desc: "Upload a paper, get 40% of every ad played. Earnings credited in real time.",
  },
];

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Multi-university",
    desc: "Add any university, program, and courses in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Peer-review gate",
    desc: "3 approval votes from same-university students required.",
  },
  {
    icon: BookOpen,
    title: "SHA-256 dedup",
    desc: "Every paper fingerprinted. No duplicates, ever.",
  },
  {
    icon: TrendingUp,
    title: "Live earnings",
    desc: "Real-time revenue tracking and one-click withdrawals.",
  },
  {
    icon: Users,
    title: "Discussions",
    desc: "Comment threads under every paper for peer help.",
  },
  {
    icon: Star,
    title: "Bounty board",
    desc: "Post a bounty, first uploader wins the credits.",
  },
];

export default function LandingPage() {
  const { data: user } = useUser();
  const [universities, setUniversities] = useState([]);
  const [heroRef, heroInView] = useInView();
  const [statsRef, statsInView] = useInView();
  const [stepsRef, stepsInView] = useInView();
  const [featRef, featInView] = useInView();

  const papers = useCountUp(24800, 1800, statsInView);
  const students = useCountUp(9300, 1800, statsInView);
  const dollars = useCountUp(12400, 1800, statsInView);

  useEffect(() => {
    fetch("/api/universities?status=approved")
      .then((r) => (r.ok ? r.json() : { universities: [] }))
      .then((d) => setUniversities((d.universities || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-white font-inter">
      <style jsx global>{`
        @keyframes lp-up { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes lp-scale { from{opacity:0;transform:scale(.92)} to{opacity:1;transform:scale(1)} }
        @keyframes lp-float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes lp-grad { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
        @keyframes lp-spin { to{transform:rotate(360deg)} }
        .lp-up { animation: lp-up .65s cubic-bezier(.22,1,.36,1) both; }
        .lp-scale { animation: lp-scale .55s cubic-bezier(.22,1,.36,1) both; }
        .lp-card { transition: transform .2s ease, box-shadow .2s ease; }
        .lp-card:hover { transform: translateY(-3px); box-shadow: 0 14px 40px rgba(0,0,0,.09); }
        .d1{animation-delay:.07s}.d2{animation-delay:.14s}.d3{animation-delay:.21s}
        .d4{animation-delay:.28s}.d5{animation-delay:.35s}.d6{animation-delay:.42s}
        .hero-bg { background: linear-gradient(135deg,#0a0f1e 0%,#0f2040 50%,#0a0f1e 100%); background-size:200% 200%; animation: lp-grad 10s ease infinite; }
        .fl1{animation:lp-float 3.5s ease-in-out infinite}
        .fl2{animation:lp-float 3.5s ease-in-out infinite;animation-delay:.9s}
        .fl3{animation:lp-float 3.5s ease-in-out infinite;animation-delay:1.8s}
      `}</style>

      <TopNav />

      {/* ── HERO ── */}
      <section
        className="hero-bg text-white py-24 relative overflow-hidden"
        ref={heroRef}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[700px] h-[700px] bg-blue-600/12 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-blue-500/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {heroInView && (
            <div className="max-w-3xl">
              <div className="lp-up inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/25 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-7">
                <Sparkles size={13} /> Earn 40% of ad revenue on every paper you
                upload
              </div>
              <h1 className="lp-up d1 text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.04]">
                Find your university's past papers in seconds.
              </h1>
              <p className="lp-up d2 mt-5 text-lg text-gray-400 max-w-xl leading-relaxed">
                A student-built, crowdsourced library of past exam papers —
                organized by university, course, year, and exam type.
              </p>
              <div className="lp-up d3 mt-8 flex flex-wrap gap-3">
                <a
                  href={user ? "/browse" : "/account/signup"}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl px-5 py-3 transition-colors text-sm shadow-lg shadow-blue-600/25"
                >
                  {user ? "Browse papers" : "Get started free"}{" "}
                  <ArrowRight size={15} />
                </a>
                <a
                  href="/upload"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium rounded-xl px-5 py-3 transition-colors text-sm"
                >
                  <Upload size={15} /> Upload a paper
                </a>
              </div>
              <div className="lp-up d4 mt-9 flex flex-wrap gap-2">
                <span className="bg-white/8 border border-white/10 rounded-full px-3 py-1 text-xs text-gray-300 inline-flex items-center gap-1.5">
                  <FileText size={11} /> CAT 1, CAT 2, Term End
                </span>
                <span className="bg-white/8 border border-white/10 rounded-full px-3 py-1 text-xs text-gray-300 inline-flex items-center gap-1.5">
                  <GraduationCap size={11} /> Crowdsourced by students
                </span>
                <span className="bg-blue-600/25 border border-blue-500/25 rounded-full px-3 py-1 text-xs text-blue-200 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />{" "}
                  Live revenue share
                </span>
              </div>
            </div>
          )}
          {heroInView && (
            <div className="mt-14 flex flex-wrap gap-4">
              <div className="fl1 bg-white/8 border border-white/12 backdrop-blur-sm rounded-2xl px-6 py-4">
                <div className="text-2xl font-bold text-white">24k+</div>
                <div className="text-xs text-gray-400 mt-0.5">
                  Papers uploaded
                </div>
              </div>
              <div className="fl2 bg-white/8 border border-white/12 backdrop-blur-sm rounded-2xl px-6 py-4">
                <div className="text-2xl font-bold text-white">40%</div>
                <div className="text-xs text-gray-400 mt-0.5">To uploaders</div>
              </div>
              <div className="fl3 bg-white/8 border border-white/12 backdrop-blur-sm rounded-2xl px-6 py-4">
                <div className="text-2xl font-bold text-white">Free</div>
                <div className="text-xs text-gray-400 mt-0.5">
                  To join & browse
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="border-b border-gray-100 bg-gray-50" ref={statsRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto text-center">
            {statsInView && (
              <>
                <div className="lp-scale">
                  <div className="text-4xl font-semibold text-gray-900">
                    {papers.toLocaleString()}+
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Papers</div>
                </div>
                <div className="lp-scale d1">
                  <div className="text-4xl font-semibold text-gray-900">
                    {students.toLocaleString()}+
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Students</div>
                </div>
                <div className="lp-scale d2">
                  <div className="text-4xl font-semibold text-gray-900">
                    ${dollars.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">Paid out</div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 border-b border-gray-100" ref={stepsRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            {stepsInView && (
              <>
                <div className="lp-up text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">
                  How it works
                </div>
                <h2 className="lp-up d1 text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
                  Simple for viewers. Simple for earners.
                </h2>
              </>
            )}
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {stepsInView &&
              STEPS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div
                    key={i}
                    className={`lp-up d${i + 1} lp-card bg-white rounded-2xl border border-gray-200 p-7 relative overflow-hidden`}
                  >
                    <div className="absolute top-0 right-0 text-8xl font-bold text-gray-100 leading-none -translate-y-3 translate-x-2 select-none">
                      {s.n}
                    </div>
                    <div className="relative z-10">
                      <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white mb-5 shadow-md shadow-blue-600/25">
                        <Icon size={19} />
                      </div>
                      <h3 className="text-base font-semibold text-gray-900">
                        {s.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                        {s.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* ── UNIVERSITIES ── */}
      <section className="py-24 bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">
                Library
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
                Universities on Unipaper
              </h2>
              <p className="text-sm text-gray-500 mt-2">
                Don't see yours? Add it and start the library for your campus.
              </p>
            </div>
            <a
              href="/browse"
              className="text-sm text-blue-600 font-semibold inline-flex items-center gap-1.5 hover:gap-2.5 transition-all"
            >
              View all <ArrowRight size={14} />
            </a>
          </div>
          {universities.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-2xl p-16 text-center">
              <GraduationCap size={36} className="text-gray-200 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-gray-900">
                Be the first to add your university
              </h3>
              <a
                href="/browse"
                className="mt-5 inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-semibold rounded-xl px-4 py-2.5"
              >
                Add a university <ArrowRight size={14} />
              </a>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {universities.map((u) => (
                <a
                  key={u.id}
                  href={`/u/${u.id}`}
                  className="lp-card bg-white rounded-2xl border border-gray-200 p-6 block group"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-semibold text-gray-600">
                      {u.name.slice(0, 1)}
                    </div>
                    <ArrowRight
                      size={14}
                      className="text-gray-300 group-hover:text-blue-600 transition-colors mt-1"
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {u.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {[u.city, u.country].filter(Boolean).join(", ") || "—"}
                  </p>
                  <div className="flex gap-2 mt-4">
                    <span className="bg-gray-50 border border-gray-200 rounded-full px-2.5 py-1 text-xs text-gray-600">
                      {u.program_count || 0} programs
                    </span>
                    <span className="bg-gray-50 border border-gray-200 rounded-full px-2.5 py-1 text-xs text-gray-600">
                      {u.paper_count || 0} papers
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── REVENUE ── */}
      <section className="py-24 border-b border-gray-100" ref={featRef}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              {featInView && (
                <>
                  <div className="lp-up text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">
                    Revenue model
                  </div>
                  <h2 className="lp-up d1 text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
                    A fair 40/60 split.
                    <br />
                    Paid in real time.
                  </h2>
                  <p className="lp-up d2 mt-4 text-sm text-gray-600 leading-relaxed">
                    Every ad watched to unlock your paper earns you 40%
                    instantly — no delays, no minimums.
                  </p>
                  <ul className="lp-up d3 mt-6 space-y-0 divide-y divide-gray-100">
                    {[
                      "Earnings tracked live in your creator dashboard",
                      "Cash out via UPI, PayPal, or bank transfer",
                      "Bonus credits for fulfilling paper bounties",
                      "Reputation badges as your contribution grows",
                      "Refer a friend — both get 7 days of Premium",
                    ].map((item) => (
                      <li
                        key={item}
                        className="py-2.5 text-sm text-gray-600 flex items-center gap-2.5"
                      >
                        <span className="w-1 h-1 rounded-full bg-blue-600 flex-shrink-0" />{" "}
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="lp-up d4 mt-8 flex gap-3">
                    <a
                      href={user ? "/upload" : "/account/signup"}
                      className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl px-4 py-2.5 transition-colors"
                    >
                      Start earning <ArrowRight size={14} />
                    </a>
                    <a
                      href="/dashboard"
                      className="inline-flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-medium rounded-xl px-4 py-2.5 border border-gray-200 transition-colors"
                    >
                      View dashboard
                    </a>
                  </div>
                </>
              )}
            </div>
            {featInView && (
              <div className="lp-scale d2 bg-gray-50 border border-gray-200 rounded-2xl p-10">
                <div className="flex justify-center gap-12">
                  <div className="text-center">
                    <Ring
                      value={40}
                      max={100}
                      size={104}
                      stroke={5}
                      color="#2563EB"
                      label="40%"
                    />
                    <div className="text-xs font-medium text-gray-500 mt-2">
                      To uploader
                    </div>
                  </div>
                  <div className="text-center">
                    <Ring
                      value={60}
                      max={100}
                      size={104}
                      stroke={5}
                      color="#111827"
                      label="60%"
                    />
                    <div className="text-xs font-medium text-gray-500 mt-2">
                      Platform
                    </div>
                  </div>
                </div>
                <div className="mt-8 grid grid-cols-2 gap-3">
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-2xl font-semibold text-gray-900">
                      $0.008
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Your share per view
                    </div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-2xl font-semibold text-gray-900">
                      24h
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Min withdrawal wait
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── FEATURES GRID ── */}
      <section className="py-24 bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3">
              Everything included
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
              Built for serious students.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="lp-card bg-white border border-gray-200 rounded-2xl p-6"
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
                    <Icon size={17} />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {f.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="hero-bg rounded-3xl p-14 sm:p-20 text-center relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-1/3 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-blue-700/10 rounded-full blur-3xl" />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                Start studying — or start earning.
              </h2>
              <p className="text-sm text-gray-400 mt-3 max-w-md mx-auto leading-relaxed">
                Free for students. Built by students. Add your university today.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <a
                  href={user ? "/browse" : "/account/signup"}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl px-5 py-3 transition-colors shadow-lg shadow-blue-600/25"
                >
                  {user ? "Browse papers" : "Create free account"}{" "}
                  <ArrowRight size={15} />
                </a>
                <a
                  href="/premium"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium rounded-xl px-5 py-3 transition-colors"
                >
                  Go ad-free with Premium
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
