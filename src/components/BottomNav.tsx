"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const S = (d: string, extra?: string) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-5 w-5"
  >
    <path d={d} />
    {extra && <path d={extra} />}
  </svg>
);

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: S("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"),
    exact: true,
  },
  {
    href: "/dashboard/purchase-orders",
    label: "สั่งซื้อ",
    icon: S(
      "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z",
      "M3 6h18M16 10a4 4 0 01-8 0",
    ),
  },
  {
    href: "/dashboard/sale-lots",
    label: "ล็อตขาย",
    icon: S(
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    ),
  },
  {
    href: "/dashboard/catalog",
    label: "Catalog",
    icon: S(
      "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
      "M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12",
    ),
  },
  {
    href: "/dashboard/inventory",
    label: "คลัง",
    icon: S("M21 8v13H3V8m19-5H2v5h20V3zM10 12h4"),
  },
  {
    href: "/dashboard/sellers",
    label: "ผู้ขาย",
    icon: S(
      "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8zm6 4v-2a4 4 0 00-3-3.87M20 8a4 4 0 010 8",
    ),
  },
  {
    href: "/dashboard/expenses",
    label: "ค่าใช้จ่าย",
    icon: S(
      "M21 4H3a2 2 0 00-2 2v12a2 2 0 002 2h18a2 2 0 002-2V6a2 2 0 00-2-2z",
      "M1 10h22",
    ),
  },
  {
    href: "/dashboard/branches",
    label: "สาขา",
    icon: S(
      "M3 21h18M3 10.5V21M21 10.5V21M12 3l9 7.5H3L12 3zM9 21v-6h6v6",
    ),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-700 bg-gray-900 md:hidden">
      <div className="mx-auto flex max-w-[375px]">
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[9px] transition-colors ${
                active
                  ? "text-blue-400 [&>svg]:drop-shadow-[0_0_4px_rgba(96,165,250,0.6)]"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-b bg-blue-400" />
              )}
              {item.icon}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
