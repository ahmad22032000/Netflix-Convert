"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrder, deleteOrder, adjustQuota } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DEVICES, DEVICE_LABELS, type Order } from "@/types";
import { notify } from "@/components/ui/toast";

export function EditOrderForm({ order }: { order: Order }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");

    const result = await updateOrder(order.id, new FormData(e.currentTarget));

    setPending(false);
    if (!result.ok) {
      setError(result.error);
      notify("Gagal menyimpan", { description: result.error, variant: "error" });
      return;
    }
    notify("Order tersimpan", { description: `Perubahan order ${order.order_number} berhasil disimpan.` });
    router.refresh();
  }

  async function onDelete() {
    const typed = prompt(
      `Order ${order.order_number} akan dihapus PERMANEN (cookie ikut terhapus).\nKetik nomor order untuk konfirmasi:`
    );
    if (typed === null) return;
    if (typed.trim().toUpperCase() !== order.order_number.toUpperCase()) {
      notify("Dibatalkan", { description: "Nomor order tidak cocok.", variant: "error" });
      return;
    }
    setDeleting(true);
    const result = await deleteOrder(order.id);
    setDeleting(false);
    if (!result.ok) {
      notify("Gagal menghapus", { description: result.error, variant: "error" });
      return;
    }
    notify("Order dihapus", { description: order.order_number });
    router.push("/admin/orders");
    router.refresh();
  }

  async function onAdjust(delta: number) {
    const result = await adjustQuota(order.id, delta, "Penyesuaian manual dari panel admin");
    if (!result.ok) {
      notify("Kuota gagal diubah", { description: "Cek pemakaian kuota.", variant: "error" });
      return;
    }
    notify("Kuota diperbarui", { description: `${delta > 0 ? "+" : ""}${delta} kuota.` });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="card space-y-5 p-4 sm:p-5">
        <h2 className="text-sm font-semibold">Detail Order</h2>

        {error && (
          <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Nomor Order</Label>
            <Input value={order.order_number} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quotaTotal">Kuota Total</Label>
            <Input
              id="quotaTotal"
              name="quotaTotal"
              type="number"
              min={order.quota_used}
              defaultValue={order.quota_total}
            />
            <p className="text-xs text-muted-foreground">Terpakai: {order.quota_used}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select id="status" name="status" defaultValue={order.status} className="input-field">
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
              <option value="expired">Kedaluwarsa</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="serviceStatus">Status Layanan</Label>
            <select
              id="serviceStatus"
              name="serviceStatus"
              defaultValue={order.service_status}
              className="input-field"
            >
              <option value="available">Tersedia</option>
              <option value="maintenance">Perawatan</option>
              <option value="unavailable">Tidak Tersedia</option>
            </select>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="label-text">Perangkat Diizinkan</legend>
          <div className="flex flex-wrap gap-4">
            {DEVICES.map((d) => (
              <label key={d} className="flex items-center gap-2 text-sm">
                <Checkbox name="allowedDevices" value={d} defaultChecked={order.allowed_devices.includes(d)} />
                {DEVICE_LABELS[d]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="customerNote">Catatan Pelanggan</Label>
          <Textarea id="customerNote" name="customerNote" rows={2} defaultValue={order.customer_note ?? ""} />
        </div>

        <Button type="submit" disabled={pending} className="btn-primary h-10">
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </form>

      <div className="card space-y-3 p-4 sm:p-5">
        <h2 className="text-sm font-semibold">Kuota</h2>
        <p className="text-sm text-muted-foreground">
          {order.quota_used} terpakai dari {order.quota_total}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onAdjust(1)}>
            +1
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => onAdjust(-1)}>
            -1
          </Button>
        </div>
      </div>

      <div className="card space-y-3 border-destructive/30 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-destructive">Hapus Order</h2>
        <p className="text-sm text-muted-foreground">
          Order dihapus permanen, termasuk cookie dan riwayatnya. Tidak bisa dikembalikan.
        </p>
        <Button type="button" variant="destructive" size="sm" disabled={deleting} onClick={onDelete}>
          {deleting ? "Menghapus..." : "Hapus Order"}
        </Button>
      </div>
    </div>
  );
}