"use client";

import { useState } from "react";
import { api } from "~/trpc/react";

type ItemRow = {
  categoryId: number | undefined;
  quantity: number;
  unitPrice: number;
};

const emptyItem = (): ItemRow => ({ categoryId: undefined, quantity: 1, unitPrice: 0 });

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "แบบร่าง",
  CONFIRMED: "ยืนยันแล้ว",
  CANCELLED: "ยกเลิก",
};

const STATUS_COLOR: Record<string, string> = {
  DRAFT: "bg-yellow-100 text-yellow-700",
  CONFIRMED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function PurchaseOrdersPage() {
  const utils = api.useUtils();
  const { data, isLoading } = api.purchaseOrder.getAll.useQuery();
  const { data: sellers } = api.seller.getAll.useQuery();
  const { data: branches } = api.branch.getAll.useQuery();
  const { data: categories } = api.category.getAll.useQuery();

  const [showForm, setShowForm] = useState(false);
  const [sellerId, setSellerId] = useState<number | undefined>();
  const [branchId, setBranchId] = useState<number | undefined>();
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemRow[]>([emptyItem()]);

  const createMutation = api.purchaseOrder.create.useMutation({
    onSuccess: async () => {
      await utils.purchaseOrder.invalidate();
      resetForm();
    },
  });

  const confirmMutation = api.purchaseOrder.confirm.useMutation({
    onSuccess: async () => utils.purchaseOrder.invalidate(),
  });

  const cancelMutation = api.purchaseOrder.cancel.useMutation({
    onSuccess: async () => utils.purchaseOrder.invalidate(),
  });

  function resetForm() {
    setShowForm(false);
    setSellerId(undefined);
    setBranchId(undefined);
    setPaymentMethod("");
    setNotes("");
    setItems([emptyItem()]);
  }

  function updateItem(index: number, patch: Partial<ItemRow>) {
    setItems((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sellerId || !branchId) return;
    const validItems = items.filter((r) => r.categoryId);
    if (!validItems.length) return;
    const mapped = validItems.map((r) => ({
      categoryId: r.categoryId!,
      quantity: r.quantity,
      unitPrice: r.unitPrice,
      totalPrice: r.quantity * r.unitPrice,
    }));
    createMutation.mutate({
      branchId,
      sellerId,
      totalAmount: mapped.reduce((s, r) => s + r.totalPrice, 0),
      paymentMethod: paymentMethod || undefined,
      notes: notes || undefined,
      items: mapped,
    });
  }

  if (isLoading) return <div className="text-gray-500">Loading...</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">ใบสั่งซื้อ</h1>
        <button
          onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showForm ? "ยกเลิก" : "+ สร้างใบสั่งซื้อ"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="mb-4 text-lg font-semibold">ใบสั่งซื้อใหม่</h2>

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">สาขา *</label>
              <select
                required
                value={branchId ?? ""}
                onChange={(e) => setBranchId(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- เลือกสาขา --</option>
                {branches?.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ผู้ขาย *</label>
              <select
                required
                value={sellerId ?? ""}
                onChange={(e) => setSellerId(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- เลือกผู้ขาย --</option>
                {sellers?.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">วิธีชำระ</label>
              <input
                type="text"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">หมายเหตุ</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">รายการสินค้า</span>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, emptyItem()])}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + เพิ่มรายการ
              </button>
            </div>
            <div className="space-y-2">
              {items.map((row, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <div className="col-span-5">
                    <select
                      value={row.categoryId ?? ""}
                      onChange={(e) => updateItem(i, { categoryId: e.target.value ? Number(e.target.value) : undefined })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">-- หมวดหมู่ --</option>
                      {categories?.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="0.001"
                      step="0.001"
                      placeholder="จำนวน"
                      value={row.quantity}
                      onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="ราคา/หน่วย"
                      value={row.unitPrice}
                      onChange={(e) => updateItem(i, { unitPrice: Number(e.target.value) })}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-1 flex items-center">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setItems((p) => p.filter((_, j) => j !== i))}
                        className="text-red-400 hover:text-red-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-right text-sm font-medium text-gray-700">
              รวม: ฿{items.reduce((s, r) => s + r.quantity * r.unitPrice, 0).toLocaleString()}
            </div>
          </div>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-lg bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
          >
            {createMutation.isPending ? "กำลังบันทึก..." : "สร้าง"}
          </button>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              {["เลขอ้างอิง", "ผู้ขาย", "สาขา", "รายการ", "ยอดรวม", "สถานะ", "วันที่", "จัดการ"].map((h) => (
                <th key={h} className="px-4 py-3 text-sm font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!data?.items?.length && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-400">ยังไม่มีใบสั่งซื้อ</td>
              </tr>
            )}
            {data?.items?.map((po) => (
              <tr key={po.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-sm text-gray-900">{po.referenceNo}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{po.seller.fullName}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{po.branch.name}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{po._count.items}</td>
                <td className="px-4 py-3 text-sm text-gray-700">฿{Number(po.totalAmount).toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs ${STATUS_COLOR[po.status] ?? ""}`}>
                    {STATUS_LABEL[po.status] ?? po.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-500">
                  {new Date(po.createdAt).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3 flex gap-2">
                  {po.status === "DRAFT" && (
                    <>
                      <button
                        onClick={() => confirmMutation.mutate({ id: po.id })}
                        className="text-sm text-green-600 hover:text-green-800"
                      >
                        ยืนยัน
                      </button>
                      <button
                        onClick={() => cancelMutation.mutate({ id: po.id })}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        ยกเลิก
                      </button>
                    </>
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
