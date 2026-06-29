"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function ExpensesPage() {
  const utils = api.useUtils();
  const { data, isLoading } = api.expense.getAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [category, setCategory] = useState("อื่นๆ");
  const [amount, setAmount] = useState<number | undefined>();
  const [note, setNote] = useState("");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 10),
  );

  const createMutation = api.expense.create.useMutation({
    onSuccess: async () => { await utils.expense.invalidate(); resetForm(); },
  });
  const updateMutation = api.expense.update.useMutation({
    onSuccess: async () => { await utils.expense.invalidate(); resetForm(); },
  });
  const deleteMutation = api.expense.delete.useMutation({
    onSuccess: async () => { await utils.expense.invalidate(); },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setCategory("อื่นๆ");
    setAmount(undefined);
    setNote("");
    setExpenseDate(new Date().toISOString().slice(0, 10));
  }

  type Expense = NonNullable<typeof data>["items"][number];

  function startEdit(e: Expense) {
    setEditingId(e.id);
    setCategory(e.category);
    setAmount(Number(e.amount));
    setNote(e.note ?? "");
    setExpenseDate(new Date(e.expenseDate).toISOString().slice(0, 10));
    setShowForm(true);
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!amount) return;
    if (editingId) {
      updateMutation.mutate({ id: editingId, category, amount, note: note || undefined });
    } else {
      createMutation.mutate({ branchId: 1, expenseDate, category, amount, note: note || undefined });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">ค่าใช้จ่าย</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ เพิ่มรายการ"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">
            {editingId ? "แก้ไขค่าใช้จ่าย" : "เพิ่มค่าใช้จ่ายใหม่"}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">วันที่</label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                disabled={!!editingId}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">หมวดหมู่</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                maxLength={50}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">จำนวนเงิน *</label>
              <input
                type="number"
                step="0.01"
                value={amount ?? ""}
                onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : undefined)}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">หมายเหตุ</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={255}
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
              {createMutation.isPending || updateMutation.isPending ? "กำลังบันทึก..." : editingId ? "บันทึก" : "สร้าง"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">วันที่</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">หมวดหมู่</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">จำนวนเงิน</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">หมายเหตุ</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">สาขา</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                  ยังไม่มีรายการค่าใช้จ่าย
                </td>
              </tr>
            )}
            {data?.items.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">
                  {new Date(e.expenseDate).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3 text-sm text-gray-700">{e.category}</td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  ฿{Number(e.amount).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">{e.note ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{e.branch?.name ?? "-"}</td>
                <td className="px-4 py-3 flex gap-3">
                  <button
                    onClick={() => startEdit(e)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    แก้ไข
                  </button>
                  <button
                    onClick={() => { if (confirm("ลบรายการนี้?")) deleteMutation.mutate({ id: e.id }); }}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.total > 50 && (
        <p className="mt-2 text-sm text-gray-400">แสดง 50 จาก {data.total} รายการ</p>
      )}
    </div>
  );
}
