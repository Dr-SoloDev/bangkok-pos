"use client";

import { api } from "~/trpc/react";

export default function InventoryPage() {
  const { data: products, isLoading } = api.product.getAll.useQuery();

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  const totalStock = products?.reduce((sum, p) => sum + Number(p.stock ?? 0), 0) ?? 0;
  const outOfStock = products?.filter((p) => !p.stock || Number(p.stock) <= 0).length ?? 0;
  const lowStock = products?.filter((p) => p.stock !== null && Number(p.stock) > 0 && Number(p.stock) <= 5).length ?? 0;

  const sorted = [...(products ?? [])].sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0));

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold text-gray-900">คลังสินค้า</h1>

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="สินค้าทั้งหมด" value={products?.length ?? 0} />
        <StatCard label="จำนวนสต็อกรวม" value={totalStock} />
        <StatCard label="สต็อกต่ำ (≤5)" value={lowStock} color="yellow" />
        <StatCard label="หมดสต็อก" value={outOfStock} color="red" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">สินค้า</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">หมวดหมู่</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">ราคา</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">สต็อก</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                  ยังไม่มีข้อมูล
                </td>
              </tr>
            )}
            {sorted.map((p) => {
              const stock = Number(p.stock ?? 0);
              const status =
                stock <= 0 ? "หมด" : stock <= 5 ? "ต่ำ" : "ปกติ";
              const statusClass =
                stock <= 0
                  ? "bg-red-100 text-red-700"
                  : stock <= 5
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700";
              return (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{p.category?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {p.price != null ? `฿${p.price.toLocaleString()}` : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">{stock}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${statusClass}`}>
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color = "blue",
}: {
  label: string;
  value: number;
  color?: "blue" | "yellow" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    yellow: "bg-yellow-50 text-yellow-700",
    red: "bg-red-50 text-red-700",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[color]}`}>
      <div className="text-2xl font-bold">{value.toLocaleString()}</div>
      <div className="mt-1 text-sm">{label}</div>
    </div>
  );
}
