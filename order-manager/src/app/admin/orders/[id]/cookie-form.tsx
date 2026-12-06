"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveCookie, deleteCookie } from "@/lib/cookie-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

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
  const [message, setMessage] = useState("");

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    const form = new FormData(e.currentTarget);
    const result = await saveCookie(orderId, form);

    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    (e.target as HTMLFormElement).reset();
    setMessage("Cookie tersimpan (terenkripsi).");
    router.refresh();
  }

  async function onDelete() {
    if (!confirm("Hapus cookie dari order ini?")) return;
    setPending(true);
    const result = await deleteCookie(orderId);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage("Cookie dihapus.");
    router.refresh();
  }

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Cookie Netflix</h2>
        <span className="text-xs text-muted-foreground">
          {hasCookie ? "Terisi" : "Kosong"}
          {updatedAt ? ` · diperbarui ${new Date(updatedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}` : ""}
        </span>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p className="text-sm text-emerald-600">{message}</p>}

      <form onSubmit={onSave} className="space-y-2">
        <Label htmlFor="cookie">Cookie baru {hasCookie ? "(menimpa yang lama)" : ""}</Label>
        <Textarea id="cookie" name="cookie" rows={4} placeholder={'JSON, header string, atau Netscape. Contoh header: NetflixId=...; SecureNetflixId=...'} />
        <p className="text-xs text-muted-foreground">
          Format didukung: JSON (Cookie-Editor), header string, Netscape. Disimpan terenkripsi
          (AES-256-GCM). Tidak pernah ditampilkan kembali, tidak di-log.
        </p>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Menyimpan..." : hasCookie ? "Ganti Cookie" : "Simpan Cookie"}
          </Button>
          {hasCookie && (
            <Button type="button" size="sm" variant="destructive" disabled={pending} onClick={onDelete}>
              Hapus Cookie
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
