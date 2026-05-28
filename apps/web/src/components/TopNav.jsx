import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import {
  Search,
  Upload,
  Bookmark,
  Bell,
  Menu,
  X,
  LayoutGrid,
  Trophy,
  Megaphone,
} from "lucide-react";

export default function TopNav() {
  const { data: user, loading } = useUser();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch("/api/me/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setUnread(d.unreadNotifications || 0);
      })
      .catch(() => {});
  }, [user]);

  const links = [
    { href: "/browse", label: "Browse" },
    { href: "/requests", label: "Requests" },
    { href: "/leaderboard", label: "Leaderboard" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? "bg-white/90 border-b border-gray-200/80 shadow-sm" : "bg-white/95 border-b border-gray-200"}`}
      style={{
        WebkitBackdropFilter: "blur(12px)",
        backdropFilter: "blur(12px)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          <div className="flex items-center gap-7">
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm group-hover:bg-blue-700 transition-colors">
                U
              </div>
              <span className="font-semibold text-gray-900 tracking-tight text-base">
                Unipaper
              </span>
            </a>
            <nav className="hidden md:flex items-center gap-0.5">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <a
              href="/browse"
              className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
            >
              <Search size={16} />
            </a>
            {user ? (
              <>
                <a
                  href="/upload"
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg px-3.5 py-1.5 transition-colors shadow-sm"
                >
                  <Upload size={13} /> Upload
                </a>
                <a
                  href="/bookmarks"
                  className="text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Bookmarks"
                >
                  <Bookmark size={17} />
                </a>
                <a
                  href="/notifications"
                  className="relative text-gray-500 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={17} />
                  {unread > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 border-2 border-white" />
                  )}
                </a>
                <a
                  href="/me"
                  className="ml-1 w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold hover:bg-gray-700 transition-colors shadow-sm"
                >
                  {(user.name || user.email || "U").slice(0, 1).toUpperCase()}
                </a>
              </>
            ) : !loading ? (
              <>
                <a
                  href="/account/signin"
                  className="text-sm text-gray-600 hover:text-gray-900 px-3.5 py-1.5 rounded-lg hover:bg-gray-100 font-medium transition-colors"
                >
                  Sign in
                </a>
                <a
                  href="/account/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg px-3.5 py-1.5 transition-colors shadow-sm"
                >
                  Get started
                </a>
              </>
            ) : null}
          </div>
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {open && (
          <div className="sm:hidden border-t border-gray-200/80 py-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="block px-3 py-2.5 text-sm text-gray-700 font-medium hover:bg-gray-50 rounded-lg"
              >
                {l.label}
              </a>
            ))}
            <div className="h-px bg-gray-100 my-2" />
            {user ? (
              <>
                <a
                  href="/upload"
                  className="block px-3 py-2.5 text-sm text-blue-600 font-semibold"
                >
                  Upload a paper
                </a>
                <a
                  href="/bookmarks"
                  className="block px-3 py-2.5 text-sm text-gray-700"
                >
                  Bookmarks
                </a>
                <a
                  href="/notifications"
                  className="block px-3 py-2.5 text-sm text-gray-700"
                >
                  Notifications
                </a>
                <a
                  href="/me"
                  className="block px-3 py-2.5 text-sm text-gray-700"
                >
                  Profile
                </a>
              </>
            ) : (
              <>
                <a
                  href="/account/signin"
                  className="block px-3 py-2.5 text-sm text-gray-700"
                >
                  Sign in
                </a>
                <a
                  href="/account/signup"
                  className="block px-3 py-2.5 text-sm text-blue-600 font-semibold"
                >
                  Get started free
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
