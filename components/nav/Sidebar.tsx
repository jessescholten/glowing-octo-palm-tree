"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: "⬡" },
  { href: "/week", label: "This Week", icon: "◫" },
  { href: "/progress", label: "Progress", icon: "↗" },
  { href: "/log", label: "Log", icon: "+" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-[#0d0d0d] border-r border-gray-800/60 min-h-screen">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800/60">
        <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
          <span className="text-white text-sm font-bold">H</span>
        </div>
        <div>
          <p className="text-sm font-bold text-white tracking-tight">HybridTrack</p>
          <p className="text-xs text-gray-500">Performance Dashboard</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 flex flex-col gap-1">
        {navItems.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-orange-500/15 text-orange-400 border border-orange-500/20"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/60"
              )}
            >
              <span className="w-5 text-center text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 border-t border-gray-800/60 pt-3">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-gray-300 hover:bg-gray-800/60 transition-all"
        >
          <span className="w-5 text-center">↩</span>
          Sign out
        </button>
      </div>
    </aside>
  );
}
