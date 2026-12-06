"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DEVICE_LABELS, type Device } from "@/types";

export function ExtractPanel({
  devices,
  remaining,
  disabled
}: {
  devices: Device[];
  remaining: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const keys = useRef<Partial<Record<Device, string>>>({});
  const [pending, setPending] = useState<Device | null>(null);
  const [link, setLink] = useState<{ device: Device; url: string } | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function extract(device: Device) {
    if (pending) return;
    setPending(device);
    setError("");
    setLink(null);
    setCopied(false);

    // Key sama dipakai saat retry agar kuota tidak terpotong dua kali.
    const key = keys.current[device] ?? crypto.randomUUID();
    keys.current[device] = key;

    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device, idempotencyKey: key })
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(json.error ?? "Gagal membuat link.");
        return;
      }

      delete keys.current[device];
      setLink({ device, url: json.link });
      router.refresh();
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setPending(null);
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Gagal menyalin. Salin link secara manual.");
    }
  }

  const canExtract = remaining > 0 && !disabled;

  // Link yang sudah didapat tetap ditampilkan walau kuota langsung habis setelahnya.
  if (!canExtract && !link) {
    return (
      <div className="glass-panel rounded-2xl p-6 shadow-xl border border-white/10">
        <p className="text-sm text-slate-400 text-center">
          {disabled ? "Layanan sedang tidak tersedia. Coba lagi nanti." : "Kuota sudah habis."}
        </p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-6 shadow-xl border border-white/10 space-y-4">
      <h2 className="text-sm font-semibold text-slate-300">Ambil link login</h2>

      {canExtract ? (
        <div className="flex flex-wrap gap-2">
          {devices.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => extract(d)}
              disabled={pending !== null}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-all hover:bg-red-500 active:bg-red-700 disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-red-600/20"
            >
              {pending === d ? "Membuat link..." : `Link ${DEVICE_LABELS[d]}`}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-400">Kuota sudah habis. Link yang sudah dibuat tetap bisa dipakai.</p>
      )}

      {error && (
        <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {link && (
        <div className="space-y-3 rounded-xl bg-white/5 p-4 border border-white/10">
          <p className="text-xs text-slate-400">
            Link {DEVICE_LABELS[link.device]} — buka sekali, jangan dibagikan.
          </p>
          <p className="break-all text-sm text-slate-200 font-mono">{link.url}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-9 items-center rounded-lg bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 transition-colors"
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500 transition-colors"
            >
              Buka
            </a>
          </div>
        </div>
      )}
    </div>
  );
}