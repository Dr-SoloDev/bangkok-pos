"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function CategoriesPage() {
  const utils = api.useUtils();
  const { data: categories, isLoading } = api.category.getAll.useQuery();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [defaultUnit, setDefaultUnit] = useState("");

  const [alertThreshold, setAlertThreshold] = useState<number | undefined>();
  const [requiresPrecious, setRequiresPrecious] = useState(false);

  const createMutation = api.category.create.useMutation({
    onSuccess: async () => {
      await utils.category.invalidate();
      resetForm();
    },
  });

  const updateMutation = api.category.update.useMutation({
    onSuccess: async () => {
      await utils.category.invalidate();
      resetForm();
    },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setDescription("");
    setSortOrder(0);
    setDefaultUnit("");
    setAlertThreshold(undefined);
    setRequiresPrecious(false);
  }

  function startEdit(cat: NonNullable<typeof categories>[number]) {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setSortOrder(cat.sortOrder);
    setDefaultUnit(cat.defaultUnit ?? "");
    setAlertThreshold(cat.alertThreshold != null ? Number(cat.alertThreshold) : undefined);
    setRequiresPrecious(cat.requiresPreciousReceipt);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        name,
        description: description || undefined,
        sortOrder,
        defaultUnit: defaultUnit || undefined,
        alertThreshold,
        requiresPreciousReceipt: requiresPrecious,
      });
    } else {
      createMutation.mutate({
        name,
        description: description || undefined,
        sortOrder,
        defaultUnit: defaultUnit || undefined,
        alertThreshold,
        requiresPreciousReceipt: requiresPrecious,
      });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">หมวดหมู่</h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ เพิ่มหมวดหมู่"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">
            {editingId ? "แก้ไขหมวดหมู่" : "เพิ่มหมวดหมู่ใหม่"}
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
                คำอธิบาย
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                หน่วยเริ่มต้น
              </label>
              <input
                type="text"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
                placeholder="kg, piece..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                ลำดับ
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                แจ้งเตือนสต็อกต่ำ
              </label>
              <input
                type="number"
                value={alertThreshold ?? ""}
                onChange={(e) =>
                  setAlertThreshold(
                    e.target.value ? Number(e.target.value) : undefined,
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={requiresPrecious}
                  onChange={(e) => setRequiresPrecious(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">
                  ต้องมีการรับของมีค่า
                </span>
              </label>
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

      {/* Category Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                ลำดับ
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                ชื่อ
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                คำอธิบาย
              </th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">
                หน่วย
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
            {categories?.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  ยังไม่มีหมวดหมู่
                </td>
              </tr>
            )}
            {categories?.map((cat) => (
              <tr key={cat.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-600">
                  {cat.sortOrder}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {cat.name}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {cat.description || "-"}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {cat.defaultUnit || "-"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-xs ${
                      cat.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => startEdit(cat)}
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
