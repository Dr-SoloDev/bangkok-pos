"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function CatalogPage() {
  const utils = api.useUtils();
  const { data: items, isLoading } = api.catalog.getAll.useQuery();
  const { data: categories } = api.category.getAll.useQuery();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [defaultPrice, setDefaultPrice] = useState<number | "">("");
  const [defaultUnit, setDefaultUnit] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const createMutation = api.catalog.create.useMutation({
    onSuccess: async () => { await utils.catalog.invalidate(); resetForm(); },
  });

  const updateMutation = api.catalog.update.useMutation({
    onSuccess: async () => { await utils.catalog.invalidate(); resetForm(); },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setCode("");
    setName("");
    setCategoryId("");
    setDefaultPrice("");
    setDefaultUnit("");
    setSortOrder(0);
    setIsActive(true);
  }

  function startEdit(item: NonNullable<typeof items>[number]) {
    setEditingId(item.id);
    setCode(item.code);
    setName(item.name);
    setCategoryId(item.categoryId);
    setDefaultPrice(item.defaultPrice != null ? Number(item.defaultPrice) : "");
    setDefaultUnit(item.defaultUnit ?? "");
    setSortOrder(item.sortOrder);
    setIsActive(item.isActive);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (categoryId === "") return;
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        code,
        name,
        categoryId: Number(categoryId),
        defaultPrice: defaultPrice !== "" ? Number(defaultPrice) : undefined,
        defaultUnit: defaultUnit || undefined,
        sortOrder,
        isActive,
      });
    } else {
      createMutation.mutate({
        code,
        name,
        categoryId: Number(categoryId),
        defaultPrice: defaultPrice !== "" ? Number(defaultPrice) : undefined,
        defaultUnit: defaultUnit || undefined,
        sortOrder,
      });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">แคตาล็อกสินค้า</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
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
              <label className="mb-1 block text-sm font-medium text-gray-700">รหัส *</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ชื่อ *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">หมวดหมู่ *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : "")}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- เลือกหมวดหมู่ --</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ราคาเริ่มต้น</label>
              <input
                type="number"
                step="0.01"
                value={defaultPrice}
                onChange={(e) => setDefaultPrice(e.target.value ? Number(e.target.value) : "")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">หน่วย</label>
              <input
                type="text"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
                placeholder="kg, ชิ้น..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ลำดับ</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            {editingId && (
              <div className="flex items-center pt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "กำลังบันทึก..."
                : editingId ? "บันทึก" : "สร้าง"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">รหัส</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">ชื่อ</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">หมวดหมู่</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">ราคา</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">หน่วย</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">สถานะ</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items?.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  ยังไม่มีสินค้า
                </td>
              </tr>
            )}
            {items?.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-mono text-gray-600">{item.code}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.category.name}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {item.defaultPrice != null ? item.defaultPrice.toLocaleString() : "-"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{item.defaultUnit || "-"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${
                    item.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => startEdit(item)}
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
