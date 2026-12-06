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
import { notify } from "@/components/ui/toast";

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
      notify("Gagal membuat order", { description: result.error, variant: "error" });
      return;
    }
    notify("Order berhasil dibuat", { description: "Cookie (jika diisi) tersimpan terenkripsi." });
    router.push("/admin/orders");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-4 sm:p-5">
      {error && (
        <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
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
          <select id="status" name="status" defaultValue="active" className="input-field">
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="serviceStatus">Status Layanan</Label>
          <select id="serviceStatus" name="serviceStatus" defaultValue="available" className="input-field">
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
              <Checkbox name="allowedDevices" value={d} defaultChecked={d === "tv"} />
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
        <Label htmlFor="cookie">Cookie Netflix (opsional)</Label>
        <Textarea
          id="cookie"
          name="cookie"
          rows={3}
          placeholder="NetflixId=...; SecureNetflixId=..."
          className="font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">
          Format: JSON (Cookie-Editor), header string, Netscape. Disimpan terenkripsi AES-256-GCM.
          Tidak pernah ditampilkan kembali atau di-log.
        </p>
      </div>

      <Button type="submit" disabled={pending} className="btn-primary h-10">
        {pending ? "Menyimpan..." : "Simpan Order"}
      </Button>
    </form>
  );
}