import Link from "next/link";
import { auth } from "~/server/auth";
import { redirect } from "next/navigation";

export default async function PosLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col bg-gray-900 text-white">
        <div className="flex h-16 items-center gap-2 border-b border-gray-700 px-6">
          <span className="text-xl font-bold">Bangkok POS</span>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            <span>📊</span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/products"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            <span>📦</span>
            <span>สินค้า / Products</span>
          </Link>

          <Link
            href="/categories"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            <span>🏷️</span>
            <span>หมวดหมู่ / Categories</span>
          </Link>
        </nav>

        <div className="border-t border-gray-700 p-4">
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span>{session.user.email ?? session.user.name}</span>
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
      <main className="flex-1 overflow-auto bg-gray-50 p-8">
        {children}
      </main>
    </div>
  );
}
