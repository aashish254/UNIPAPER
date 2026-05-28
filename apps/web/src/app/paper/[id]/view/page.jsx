import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import useUser from "@/utils/useUser";
import { ArrowLeft, Play, Lock, AlertTriangle, Crown } from "lucide-react";

/**
 * Secure paper viewer.
 *
 * Flow:
 *   1. Check premium status. If not premium, show "Watch ad" gate (placeholder rewarded ad — uses a 5-second timer as the v1 placeholder until AdSense is configured).
 *   2. POST /api/papers/[id]/view with adWatched=true to get the file URL + watermark.
 *   3. Render inside an iframe with dynamic diagonal watermark overlay.
 *   4. Disable right-click + common keyboard shortcuts; log screenshot attempts.
 */
export default function PaperViewerPage({ params }) {
  const paperId = parseInt(params.id, 10);
  const { data: user, loading: userLoading } = useUser();

  const [stage, setStage] = useState("loading"); // loading | gate | watching | viewing | error | suspended
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [viewData, setViewData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const { data: premiumData } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => {
      const r = await fetch("/api/me/premium-status");
      if (!r.ok) return { isPremium: false };
      return r.json();
    },
    enabled: !!user,
  });

  // On load, decide whether to gate or go straight to view (premium)
  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      window.location.href = `/account/signin?callbackUrl=/paper/${paperId}/view`;
      return;
    }
    if (premiumData === undefined) return;
    if (premiumData?.isPremium) {
      unlockPaper(false);
    } else {
      setStage("gate");
    }
  }, [user, userLoading, premiumData, paperId]);

  const unlockPaper = useCallback(
    async (adWatched) => {
      setStage("watching");
      try {
        const r = await fetch(`/api/papers/${paperId}/view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adWatched,
            adImpressionId: adWatched ? `placeholder-${Date.now()}` : null,
          }),
        });
        const data = await r.json();
        if (!r.ok) {
          if (data.needsAd) {
            setStage("gate");
            return;
          }
          if (r.status === 403) {
            setErrorMsg(data.error || "Access denied");
            setStage("suspended");
            return;
          }
          throw new Error(data.error || "Failed to unlock");
        }
        setViewData(data);
        setStage("viewing");
      } catch (err) {
        setErrorMsg(err.message);
        setStage("error");
      }
    },
    [paperId],
  );

  // Ad countdown
  useEffect(() => {
    if (stage !== "gate") return;
  }, [stage]);

  const startAd = () => {
    setStage("watching");
    setSecondsLeft(5);
    let s = 5;
    const interval = setInterval(() => {
      s -= 1;
      setSecondsLeft(s);
      if (s <= 0) {
        clearInterval(interval);
        unlockPaper(true);
      }
    }, 1000);
  };

  // Screenshot detection (best-effort)
  useEffect(() => {
    if (stage !== "viewing") return;
    const handler = (e) => {
      // PrintScreen
      if (
        e.key === "PrintScreen" ||
        ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P"))
      ) {
        fetch(`/api/papers/${paperId}/screenshot-detected`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform: "web" }),
        }).catch(() => {});
        e.preventDefault();
      }
    };
    const blockContext = (e) => e.preventDefault();
    window.addEventListener("keydown", handler);
    window.addEventListener("contextmenu", blockContext);
    return () => {
      window.removeEventListener("keydown", handler);
      window.removeEventListener("contextmenu", blockContext);
    };
  }, [stage, paperId]);

  return (
    <div className="min-h-screen bg-gray-900 font-inter">
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <a
            href={`/paper/${paperId}`}
            className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white"
          >
            <ArrowLeft size={16} /> Back to paper
          </a>
          {viewData && (
            <div className="text-xs text-gray-400">
              Viewing as{" "}
              <span className="text-gray-200">{viewData.watermark?.name}</span>
            </div>
          )}
        </div>
      </header>

      {stage === "loading" && (
        <CenterCard>
          <div className="text-sm text-gray-300">Loading…</div>
        </CenterCard>
      )}

      {stage === "gate" && (
        <CenterCard>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
              <Lock size={20} className="text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Watch a short ad to unlock
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              5 seconds. Helps support the uploader — 40% goes to them.
            </p>
            <button
              onClick={startAd}
              className="mt-5 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md px-4 py-2.5"
            >
              <Play size={14} /> Watch ad
            </button>
            <a
              href="/premium"
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-400 font-medium block"
            >
              <Crown size={14} className="inline" /> Skip ads with Premium
            </a>
          </div>
        </CenterCard>
      )}

      {stage === "watching" && (
        <CenterCard>
          <div className="text-center">
            <div className="text-5xl font-semibold text-white mb-2">
              {secondsLeft}
            </div>
            <div className="text-sm text-gray-400">
              Ad playing — please wait
            </div>
            <div className="mt-6 bg-gray-800 border border-gray-700 rounded-lg p-8 text-xs text-gray-500">
              [ Ad placeholder ] Real AdSense / AdMob ads will appear here once
              configured.
            </div>
          </div>
        </CenterCard>
      )}

      {stage === "suspended" && (
        <CenterCard>
          <div className="text-center max-w-md">
            <AlertTriangle size={28} className="text-orange-500 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white">
              Access temporarily suspended
            </h2>
            <p className="text-sm text-gray-400 mt-2">{errorMsg}</p>
          </div>
        </CenterCard>
      )}

      {stage === "error" && (
        <CenterCard>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-white">
              Could not load paper
            </h2>
            <p className="text-sm text-gray-400 mt-1">{errorMsg}</p>
            <a
              href={`/paper/${paperId}`}
              className="mt-4 inline-flex items-center gap-2 bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2"
            >
              Go back
            </a>
          </div>
        </CenterCard>
      )}

      {stage === "viewing" && viewData && <SecureViewer viewData={viewData} />}
    </div>
  );
}

function CenterCard({ children }) {
  return (
    <div
      className="flex items-center justify-center"
      style={{ minHeight: "calc(100vh - 56px)" }}
    >
      <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-8 max-w-md w-full mx-4">
        {children}
      </div>
    </div>
  );
}

function SecureViewer({ viewData }) {
  const { fileUrl, mimeType, watermark } = viewData;
  const isImage = (mimeType || "").startsWith("image/");

  const watermarkText = `${watermark.name} · ${watermark.email} · ${watermark.token}`;

  return (
    <div className="relative" style={{ minHeight: "calc(100vh - 56px)" }}>
      {/* Watermark overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-10 select-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            transform: "rotate(-30deg)",
            transformOrigin: "center",
            display: "flex",
            flexWrap: "wrap",
            alignContent: "center",
            justifyContent: "center",
            opacity: 0.18,
          }}
        >
          {[...Array(40)].map((_, i) => (
            <div
              key={i}
              className="text-gray-900 text-xs font-medium whitespace-nowrap m-8"
              style={{ fontFamily: "Inter" }}
            >
              {watermarkText}
            </div>
          ))}
        </div>
      </div>

      {/* Document */}
      <div className="bg-white" style={{ minHeight: "calc(100vh - 56px)" }}>
        {isImage ? (
          <img
            src={fileUrl}
            alt="Paper"
            className="w-full h-auto select-none"
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        ) : (
          <iframe
            src={`${fileUrl}#toolbar=0&navpanes=0&view=FitH`}
            title="Paper"
            className="w-full border-0"
            style={{ minHeight: "calc(100vh - 56px)" }}
          />
        )}
      </div>
    </div>
  );
}
