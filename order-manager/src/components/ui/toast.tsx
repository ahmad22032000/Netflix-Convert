"use client";

import { useEffect, useState } from "react";

type ToastItem = {
  id: number;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
};

type ToastDetail = Omit<ToastItem, "id">;

const EVENT = "app:toast";

/** Tampilkan toast dari mana saja (client component). */
export function notify(title: string, opts?: { description?: string; variant?: ToastDetail["variant"] }) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastDetail>(EVENT, {
      detail: {
        title,
        description: opts?.description,
        variant: opts?.variant ?? "success"
      }
    })
  );
}

const STYLES: Record<ToastItem["variant"], string> = {
  success: "border-emerald-200 bg-white text-emerald-700",
  error: "border-red-200 bg-white text-red-700",
  info: "border-slate-200 bg-white text-slate-700"
};

const ICONS: Record<ToastItem["variant"], string> = {
  success: "✓",
  error: "✕",
  info: "i"
};

const ICON_STYLES: Record<ToastItem["variant"], string> = {
  success: "bg-emerald-100 text-emerald-700",
  error: "bg-red-100 text-red-700",
  info: "bg-slate-100 text-slate-700"
};

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    let counter = 0;
    function onToast(e: Event) {
      const detail = (e as CustomEvent<ToastDetail>).detail;
      const id = ++counter;
      setItems((prev) => [...prev, { id, ...detail }]);
      setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    }
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4 sm:left-auto sm:right-4 sm:translate-x-0"
    >
      {items.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3 shadow-lg ${STYLES[t.variant]}`}
          style={{ animation: "toast-in 180ms ease-out" }}
        >
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ICON_STYLES[t.variant]}`}
          >
            {ICONS[t.variant]}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{t.title}</p>
            {t.description && (
              <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}