"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

export default function SellersPage() {
  const utils = api.useUtils();
  const { data: sellers, isLoading } = api.seller.getAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [fullName, setFullName] = useState("");
  const [idCard, setIdCard] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [vehiclePlate, setVehiclePlate] = useState("");

  const [blacklistId, setBlacklistId] = useState<number | null>(null);
  const [blacklistReason, setBlacklistReason] = useState("");

  const createMutation = api.seller.create.useMutation({
    onSuccess: async () => { await utils.seller.invalidate(); resetForm(); },
  });
  const updateMutation = api.seller.update.useMutation({
    onSuccess: async () => { await utils.seller.invalidate(); resetForm(); },
  });
  const blacklistMutation = api.seller.blacklist.useMutation({
    onSuccess: async () => { await utils.seller.invalidate(); setBlacklistId(null); setBlacklistReason(""); },
  });
  const unblacklistMutation = api.seller.unblacklist.useMutation({
    onSuccess: async () => { await utils.seller.invalidate(); },
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setFullName("");
    setIdCard("");
    setPhone("");
    setAddress("");
    setVehiclePlate("");
  }

  function startEdit(s: NonNullable<typeof sellers>[number]) {
    setEditingId(s.id);
    setFullName(s.fullName);
    setIdCard(s.idCard ?? "");
    setPhone(s.phone ?? "");
    setAddress(s.address ?? "");
    setVehiclePlate(s.vehiclePlate ?? "");
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, fullName, idCard: idCard || undefined, phone: phone || undefined, address: address || undefined, vehiclePlate: vehiclePlate || undefined });
    } else {
      createMutation.mutate({ fullName, branchId: 1, idCard: idCard || undefined, phone: phone || undefined, address: address || undefined, vehiclePlate: vehiclePlate || undefined });
    }
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">ผู้ขาย</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ เพิ่มผู้ขาย"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">{editingId ? "แก้ไขผู้ขาย" : "เพิ่มผู้ขายใหม่"}</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "ชื่อ-นามสกุล *", value: fullName, set: setFullName, required: true },
              { label: "เลขบัตรประชาชน", value: idCard, set: setIdCard },
              { label: "เบอร์โทร", value: phone, set: setPhone },
              { label: "ทะเบียนรถ", value: vehiclePlate, set: setVehiclePlate },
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

      {blacklistId && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <h3 className="mb-2 font-semibold text-red-800">ระบุเหตุผลการ Blacklist</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={blacklistReason}
              onChange={(e) => setBlacklistReason(e.target.value)}
              placeholder="เหตุผล..."
              className="flex-1 rounded-lg border border-red-300 px-3 py-2 focus:border-red-500 focus:outline-none"
            />
            <button
              onClick={() => blacklistMutation.mutate({ id: blacklistId, reason: blacklistReason })}
              disabled={!blacklistReason || blacklistMutation.isPending}
              className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-50"
            >
              ยืนยัน
            </button>
            <button onClick={() => setBlacklistId(null)} className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100">
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              {["ชื่อ-นามสกุล", "เบอร์โทร", "เลขบัตร", "ทะเบียนรถ", "สาขา", "สถานะ", "จัดการ"].map((h) => (
                <th key={h} className="px-4 py-3 text-sm font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sellers?.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">ยังไม่มีผู้ขาย</td></tr>
            )}
            {sellers?.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{s.fullName}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.phone ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.idCard ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.vehiclePlate ?? "-"}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{s.branch?.name ?? "-"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${s.isBlacklisted ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                    {s.isBlacklisted ? "Blacklisted" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-3 text-sm">
                  <button onClick={() => startEdit(s)} className="text-blue-600 hover:text-blue-800">แก้ไข</button>
                  {s.isBlacklisted ? (
                    <button onClick={() => unblacklistMutation.mutate({ id: s.id })} className="text-green-600 hover:text-green-800">ปลด Blacklist</button>
                  ) : (
                    <button onClick={() => setBlacklistId(s.id)} className="text-red-600 hover:text-red-800">Blacklist</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
