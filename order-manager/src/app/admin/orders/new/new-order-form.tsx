"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createOrder } from "@/lib/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DEVICES, DEVICE_LABELS } from "@/types";

export function NewOrderForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");

    const result = await createOrder(new FormData(e.currentTarget));

    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/admin/orders");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <p role="alert" className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="orderNumber">Nomor Order</Label>
          <Input id="orderNumber" name="orderNumber" placeholder="NF006" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quotaTotal">Kuota Total</Label>
          <Input id="quotaTotal" name="quotaTotal" type="number" min={1} defaultValue={1} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <select
            id="status"
            name="status"
            defaultValue="active"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="serviceStatus">Status Layanan</Label>
          <select
            id="serviceStatus"
            name="serviceStatus"
            defaultValue="available"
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
            <label key={d} htmlFor={`device-${d}`} className="flex items-center gap-2 text-sm">
              <Checkbox id={`device-${d}`} name="allowedDevices" value={d} defaultChecked={d === "tv"} />
              {DEVICE_LABELS[d]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="customerNote">Catatan Pelanggan</Label>
        <Textarea id="customerNote" name="customerNote" rows={2} />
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
        {pending ? "Menyimpan..." : "Simpan Order"}
      </Button>
    </form>
  );
}
