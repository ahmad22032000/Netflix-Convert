"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveCookie, deleteCookie } from "@/lib/cookie-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/ui/toast";

export function CookieForm({
  orderId,
  hasCookie,
  updatedAt
}: {
  orderId: string;
  hasCookie: boolean;
  updatedAt: string | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const result = await saveCookie(orderId, form);

    setPending(false);
    if (!result.ok) {
      setError(result.error);
      notify("Cookie gagal disimpan", { description: result.error, variant: "error" });
      return;
    }
    (e.target as HTMLFormElement).reset();
    notify("Cookie tersimpan", {
      description: "Cookie Netflix dienkripsi dan siap dipakai."
    });
    router.refresh();
  }

  async function onDelete() {
    if (!confirm("Hapus cookie dari order ini?")) return;
    setPending(true);
    const result = await deleteCookie(orderId);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      notify("Cookie gagal dihapus", { description: result.error, variant: "error" });
      return;
    }
    notify("Cookie dihapus", { description: "Order ini tidak bisa generate link sampai cookie diisi lagi." });
    router.refresh();
  }

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Cookie Netflix</h2>
        <span className={`badge border text-xs ${hasCookie ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-muted text-muted-foreground"}`}>
          {hasCookie ? "Terisi" : "Kosong"}
          {updatedAt
            ? ` · ${new Date(updatedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}`
            : ""}
        </span>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <form onSubmit={onSave} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="cookie">Cookie baru {hasCookie ? "(menimpa yang lama)" : ""}</Label>
          <Textarea
            id="cookie"
            name="cookie"
            rows={4}
            placeholder="JSON, header string, atau Netscape. Contoh: NetflixId=...; SecureNetflixId=..."
            className="font-mono text-xs"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Format: JSON (Cookie-Editor), header string, Netscape. Disimpan terenkripsi AES-256-GCM,
          tidak pernah ditampilkan kembali atau di-log.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="btn-primary h-9 px-3 text-xs">
            {pending ? "Menyimpan..." : hasCookie ? "Ganti Cookie" : "Simpan Cookie"}
          </Button>
          {hasCookie && (
            <Button type="button" variant="destructive" disabled={pending} onClick={onDelete} className="h-9 px-3 text-xs">
              Hapus Cookie
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}