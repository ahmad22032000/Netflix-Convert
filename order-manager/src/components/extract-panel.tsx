"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEVICE_LABELS, type Device } from "@/types";
import { notify } from "@/components/ui/toast";

const DEVICE_ICONS: Record<Device, React.ReactNode> = {
  tv: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17h6m-6 4h6m-9-4h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  ),
  phone: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  ),
  laptop: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  )
};

const LINK_TTL_MS = 15 * 60 * 1000; // 15 menit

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
  const [link, setLink] = useState<{ device: Device; url: string; expiresAt: number } | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  // Countdown timer
  useEffect(() => {
    if (!link) return;
    const update = () => {
      const left = Math.max(0, link.expiresAt - Date.now());
      setTimeLeft(left);
      if (left === 0) {
        setLink(null);
        notify("Link kedaluwarsa", { description: "Link login sudah tidak valid.", variant: "info" });
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [link]);

  async function extract(device: Device) {
    if (pending) return;
    setPending(device);
    setError("");
    setLink(null);
    setCopied(false);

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
        notify("Gagal membuat link", { description: json.error, variant: "error" });
        return;
      }

      delete keys.current[device];
      setLink({
        device,
        url: json.link,
        expiresAt: Date.now() + LINK_TTL_MS
      });
      notify("Link berhasil dibuat", {
        description: `Link ${DEVICE_LABELS[device]} berlaku 15 menit.`
      });
      router.refresh();
    } catch {
      setError("Koneksi gagal. Coba lagi.");
      notify("Koneksi gagal", { variant: "error" });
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
      notify("Link disalin", { description: "Siap ditempel ke browser." });
    } catch {
      setError("Gagal menyalin. Salin link secara manual.");
      notify("Gagal menyalin", { variant: "error" });
    }
  }

  const canExtract = remaining > 0 && !disabled;

  if (!canExtract && !link) {
    return (
      <div className="card p-6 text-center">
        <p className="text-sm text-muted-foreground">
          {disabled ? "Layanan sedang tidak tersedia. Coba lagi nanti." : "Kuota sudah habis."}
        </p>
      </div>
    );
  }

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Ambil link login</h2>
        <span className="badge border bg-muted/50 text-muted-foreground">
          Sisa {remaining}
        </span>
      </div>

      {canExtract ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {devices.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => extract(d)}
              disabled={pending !== null}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50"
            >
              {pending === d ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Membuat…
                </>
              ) : (
                <>
                  {DEVICE_ICONS[d]}
                  {DEVICE_LABELS[d]}
                </>
              )}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Kuota sudah habis. Link yang sudah dibuat tetap bisa dipakai.
        </p>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {link && (
        <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="badge border bg-background">{DEVICE_LABELS[link.device]}</span>
              <span>Buka sekali, jangan dibagikan.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge border bg-primary text-primary-foreground">
                {Math.floor(timeLeft / 60000)}:{String(timeLeft % 60000 / 1000).padStart(2, "0")}
              </span>
              <span className="text-xs text-muted-foreground">menit</span>
            </div>
          </div>
          <p className="break-all rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed">
            {link.url}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copy}
              className="btn-secondary h-9 flex-1 px-3 text-xs sm:flex-none"
            >
              {copied ? "Tersalin ✓" : "Salin"}
            </button>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary h-9 flex-1 px-3 text-xs sm:flex-none"
            >
              Buka
            </a>
          </div>
        </div>
      )}
    </div>
  );
}