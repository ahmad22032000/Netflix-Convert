"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrder, archiveOrder, adjustQuota } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DEVICES, DEVICE_LABELS, type Order } from "@/types";

export function EditOrderForm({ order }: { order: Order }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    const result = await updateOrder(order.id, new FormData(e.currentTarget));

    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Tersimpan.");
    router.refresh();
  }

  async function onArchive() {
    if (
      !confirm(`Arsipkan order ${order.order_number}? Order tidak akan bisa dipakai pelanggan lagi.`)
    )
      return;
    const result = await archiveOrder(order.id);
    if (!result.ok) {
      setError("Gagal mengarsipkan.");
      return;
    }
    router.push("/admin/orders");
  }

  async function onAdjust(delta: number) {
    const result = await adjustQuota(order.id, delta, "Penyesuaian manual dari panel admin");
    if (!result.ok) {
      setError("Kuota tidak bisa diubah (cek pemakaian).");
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {message && <p className="text-sm text-emerald-600">{message}</p>}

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
            <select
              id="status"
              name="status"
              defaultValue={order.status}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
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
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="available">Tersedia</option>
              <option value="maintenance">Perawatan</option>
              <option value="unavailable">Tidak Tersedia</option>
            </select>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Perangkat Diizinkan</legend>
          <div className="flex flex-wrap gap-4">
            {DEVICES.map((d) => (
              <label key={d} htmlFor={`edit-device-${d}`} className="flex items-center gap-2 text-sm">
                <Checkbox
                  id={`edit-device-${d}`}
                  name="allowedDevices"
                  value={d}
                  defaultChecked={order.allowed_devices.includes(d)}
                />
                {DEVICE_LABELS[d]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-2">
          <Label htmlFor="customerNote">Catatan Pelanggan</Label>
          <Textarea id="customerNote" name="customerNote" rows={2} defaultValue={order.customer_note ?? ""} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cookie">Cookie Netflix (1 per order)</Label>
          <Textarea id="cookie" name="cookie" rows={3} placeholder="NetflixId=...; SecureNetflixId=..." />
          <p className="text-xs text-muted-foreground">
            Format didukung: JSON (Cookie-Editor), header string, Netscape. Disimpan terenkripsi
            (AES-256-GCM). Tidak pernah ditampilkan kembali, tidak di-log. Menimpa cookie lama.
          </p>
        </div>

        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </form>

      <div className="rounded-lg border p-4 space-y-3">
        <h2 className="text-sm font-medium">Kuota</h2>
        <p className="text-sm text-muted-foreground">{order.quota_used} terpakai dari {order.quota_total}</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onAdjust(1)}>
            +1
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => onAdjust(-1)}>
            -1
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-destructive/40 p-4 space-y-3">
        <h2 className="text-sm font-medium text-destructive">Arsipkan</h2>
        <p className="text-sm text-muted-foreground">Order diarsipkan (soft delete). Riwayat tetap tersimpan.</p>
        <Button type="button" variant="destructive" size="sm" onClick={onArchive}>
          Arsipkan Order
        </Button>
      </div>
    </div>
  );
}
