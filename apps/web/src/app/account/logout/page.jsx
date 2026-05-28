import { useEffect } from "react";
import useAuth from "@/utils/useAuth";

export default function LogoutPage() {
  const { signOut } = useAuth();
  useEffect(() => {
    signOut({ callbackUrl: "/", redirect: true });
  }, [signOut]);
  return (
    <div className="min-h-screen bg-white font-inter flex items-center justify-center">
      <style
        jsx
        global
      >{`@keyframes spinAnim { to { transform: rotate(360deg); } }`}</style>
      <div className="text-center">
        <div
          className="w-8 h-8 mx-auto rounded-full border-2 border-gray-200 border-t-blue-600 mb-3"
          style={{ animation: "spinAnim 0.7s linear infinite" }}
        />
        <p className="text-sm text-gray-500">Signing you out…</p>
      </div>
    </div>
  );
}
