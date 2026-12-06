"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../lib/supabaseClient";

const MENU = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/peserta-didik", label: "Peserta Didik", icon: "🧒" },
  { href: "/kamar", label: "Kamar", icon: "🛏️" },
  { href: "/inventaris", label: "Inventaris", icon: "📦" },
  { href: "/laporan", label: "Laporan", icon: "📊" },
];

export default function NavShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname?.startsWith("/login");

  if (isLogin) return <>{children}</>;

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar - desktop only */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-navy text-warmwhite px-4 py-6 gap-1">
        <div className="text-xl font-semibold mb-8 px-2">MANDALA</div>
        {MENU.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl2 transition ${
              pathname?.startsWith(item.href)
                ? "bg-blue/40 font-medium"
                : "hover:bg-blue/20"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
        <button
          onClick={handleLogout}
          className="mt-auto flex items-center gap-3 px-3 py-2 rounded-xl2 hover:bg-blue/20 text-left"
        >
          <span>🚪</span> Keluar
        </button>
      </aside>

      <main className="flex-1 pb-20 md:pb-6">{children}</main>

      {/* Bottom nav - mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-blue/20 flex justify-around py-2 shadow-soft">
        {MENU.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center text-xs px-2 ${
              pathname?.startsWith(item.href) ? "text-navy font-semibold" : "text-blue"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
