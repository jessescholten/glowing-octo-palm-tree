"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: "⬡" },
  { href: "/week", label: "Week", icon: "◫" },
  { href: "/log", label: "Log", icon: "+" },
  { href: "/progress", label: "Progress", icon: "↗" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0d0d0d] border-t border-gray-800/80 safe-area-pb">
      <div className="flex items-stretch h-16">
        {navItems.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                active ? "text-orange-400" : "text-gray-600 hover:text-gray-400"
              )}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span className="leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
