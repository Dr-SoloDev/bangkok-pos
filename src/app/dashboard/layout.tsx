import Link from "next/link";
import { auth } from "~/server/auth";
import { redirect } from "next/navigation";
import { BottomNav } from "~/components/BottomNav";

const navItems = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/purchase-orders", icon: "🛒", label: "สั่งซื้อ" },
  { href: "/dashboard/sale-lots", icon: "📋", label: "ล็อตขาย" },
  { href: "/dashboard/catalog", icon: "📦", label: "Catalog" },
  { href: "/dashboard/inventory", icon: "🏪", label: "คลัง" },
  { href: "/dashboard/sellers", icon: "👥", label: "ผู้ขาย" },
  { href: "/dashboard/expenses", icon: "💸", label: "ค่าใช้จ่าย" },
  { href: "/dashboard/branches", icon: "🏢", label: "สาขา" },
];

export default async function PosLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  return (
    <div className="flex min-h-screen">
      {/* Sidebar — desktop only */}
      <aside className="hidden w-64 flex-col bg-gray-900 text-white md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-gray-700 px-6">
          <span className="text-xl font-bold">Bangkok POS</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="border-t border-gray-700 p-4">
          <div className="text-sm text-gray-400">
            {session.user.email ?? session.user.name}
          </div>
          <a
            href="/api/auth/signout"
            className="mt-2 block text-sm text-red-400 hover:text-red-300"
          >
            Sign out
          </a>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-gray-50 p-8 pb-20 md:pb-8">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
