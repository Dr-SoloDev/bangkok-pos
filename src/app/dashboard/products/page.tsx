"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function ProductsPage() {
  const utils = api.useUtils();
  const { data: products, isLoading } = api.product.getAll.useQuery();
  const { data: categories } = api.category.getAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [price, setPrice] = useState<number | undefined>();
  const [priceTier1, setPriceTier1] = useState<number | undefined>();
  const [priceTier2, setPriceTier2] = useState<number | undefined>();
  const [priceTier3, setPriceTier3] = useState<number | undefined>();
  const [stock, setStock] = useState<number | undefined>();

  const createMutation = api.product.create.useMutation({
    onSuccess: async () => {
      await utils.product.invalidate();
      resetForm();
    },
  });

  const updateMutation = api.product.update.useMutation({
    onSuccess: async () => {
      await utils.product.invalidate();
      resetForm();
    },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setCategoryId(undefined);
    setPrice(undefined);
    setPriceTier1(undefined);
    setPriceTier2(undefined);
    setPriceTier3(undefined);
    setStock(undefined);
  }

  function startEdit(p: NonNullable<typeof products>[number]) {
    setEditingId(p.id);
    setName(p.name);
    setCategoryId(p.categoryId ?? undefined);
    setPrice(p.price != null ? Number(p.price) : undefined);
    setPriceTier1(p.priceTier1 != null ? Number(p.priceTier1) : undefined);
    setPriceTier2(p.priceTier2 != null ? Number(p.priceTier2) : undefined);
    setPriceTier3(p.priceTier3 != null ? Number(p.priceTier3) : undefined);
    setStock(p.stock != null ? Number(p.stock) : undefined);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        name,
        categoryId,
        price,
        priceTier1,
        priceTier2,
        priceTier3,
        stock,
      });
    } else {
      createMutation.mutate({
        name,
        branchId: 1,
        categoryId,
        price,
        priceTier1,
        priceTier2,
        priceTier3,
        stock,
      });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">สินค้า</h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ เพิ่มสินค้า"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">
            {editingId ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ชื่อ *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                หมวดหมู่
              </label>
              <select
                value={categoryId ?? ""}
                onChange={(e) =>
                  setCategoryId(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- ไม่ระบุ --</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ราคา
              </label>
              <input
                type="number"
                step="0.01"
                value={price ?? ""}
                onChange={(e) =>
                  setPrice(e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ราคา Tier 1
              </label>
              <input
                type="number"
                step="0.01"
                value={priceTier1 ?? ""}
                onChange={(e) =>
                  setPriceTier1(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ราคา Tier 2
              </label>
              <input
                type="number"
                step="0.01"
                value={priceTier2 ?? ""}
                onChange={(e) =>
                  setPriceTier2(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ราคา Tier 3
              </label>
              <input
                type="number"
                step="0.01"
                value={priceTier3 ?? ""}
                onChange={(e) =>
                  setPriceTier3(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                สต็อก
              </label>
              <input
                type="number"
                step="0.001"
                value={stock ?? ""}
                onChange={(e) =>
                  setStock(e.target.value ? Number(e.target.value) : undefined)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "กำลังบันทึก..."
                : editingId
                  ? "บันทึก"
                  : "สร้าง"}
            </button>
          </div>
        </form>
      )}

      {/* Product Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                ชื่อ
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                หมวดหมู่
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                ราคา
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                สต็อก
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                สถานะ
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                จัดการ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products?.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  ยังไม่มีสินค้า
                </td>
              </tr>
            )}
            {products?.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">
                  {p.name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {p.category?.name ?? "-"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {p.price != null
                    ? `฿${p.price.toLocaleString()}`
                    : "-"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  {p.stock != null ? Number(p.stock) : "-"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs ${
                      p.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => startEdit(p)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    แก้ไข
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
