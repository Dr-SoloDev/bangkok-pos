"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function BranchesPage() {
  const utils = api.useUtils();
  const { data: branches, isLoading } = api.branch.getAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [costMethod, setCostMethod] = useState<"FIFO" | "WEIGHTED">("FIFO");

  const createMutation = api.branch.create.useMutation({
    onSuccess: async () => { await utils.branch.invalidate(); resetForm(); },
  });
  const updateMutation = api.branch.update.useMutation({
    onSuccess: async () => { await utils.branch.invalidate(); resetForm(); },
  });
  const toggleMutation = api.branch.toggleActive.useMutation({
    onSuccess: async () => { await utils.branch.invalidate(); },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setCode("");
    setName("");
    setAddress("");
    setPhone("");
    setCostMethod("FIFO");
  }

  function startEdit(b: NonNullable<typeof branches>[number]) {
    setEditingId(b.id);
    setCode(b.code);
    setName(b.name);
    setAddress(b.address ?? "");
    setPhone(b.phone ?? "");
    setCostMethod(b.costMethod as "FIFO" | "WEIGHTED");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, code, name, address: address || undefined, phone: phone || undefined, costMethod });
    } else {
      createMutation.mutate({ code, name, address: address || undefined, phone: phone || undefined, costMethod });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">สาขา</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ เพิ่มสาขา"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">{editingId ? "แก้ไขสาขา" : "เพิ่มสาขาใหม่"}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "รหัสสาขา *", value: code, set: setCode, required: true },
              { label: "ชื่อสาขา *", value: name, set: setName, required: true },
              { label: "เบอร์โทร", value: phone, set: setPhone },
            ].map(({ label, value, set, required }) => (
              <div key={label}>
                <label className="mb-1 block text-sm font-medium text-gray-700">{label}</label>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => set(e.target.value)}
                  required={required}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ))}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">วิธีคำนวณต้นทุน</label>
              <select
                value={costMethod}
                onChange={(e) => setCostMethod(e.target.value as "FIFO" | "WEIGHTED")}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="FIFO">FIFO</option>
                <option value="WEIGHTED">Weighted Average</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">ที่อยู่</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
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
              {["รหัส", "ชื่อสาขา", "เบอร์โทร", "ที่อยู่", "วิธีคำนวณต้นทุน", "จัดการ"].map((h) => (
                <th key={h} className="px-4 py-3 text-sm font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {branches?.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">ยังไม่มีสาขา</td></tr>
            )}
            {branches?.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-sm text-gray-700">{b.code}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{b.name}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.phone ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.address ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{b.costMethod}</td>
                <td className="px-4 py-3 flex gap-3 text-sm">
                  <button onClick={() => startEdit(b)} className="text-blue-600 hover:text-blue-800">แก้ไข</button>
                  <button
                    onClick={() => toggleMutation.mutate({ id: b.id })}
                    disabled={toggleMutation.isPending}
                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    ปิดสาขา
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
