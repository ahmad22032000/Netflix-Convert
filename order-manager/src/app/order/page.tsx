import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { readSession } from "@/lib/session";
import { ExtractPanel } from "@/components/extract-panel";
import { DEVICE_LABELS, type Device } from "@/types";

export const dynamic = "force-dynamic";

const STATUS_INFO: Record<string, { label: string; className: string }> = {
  active: {
    label: "Aktif",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200"
  },
  inactive: {
    label: "Nonaktif",
    className: "bg-slate-50 text-slate-600 border border-slate-200"
  },
  expired: {
    label: "Kedaluwarsa",
    className: "bg-red-50 text-red-700 border border-red-200"
  },
  archived: {
    label: "Diarsipkan",
    className: "bg-amber-50 text-amber-700 border border-amber-200"
  }
};

export default async function OrderPage() {
  const session = await readSession();
  if (!session) redirect("/");

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      "order_number, status, allowed_devices, quota_total, quota_used, service_status, netflix_cookie_enc"
    )
    .eq("id", session.orderId)
    .maybeSingle();

  if (!order) redirect("/");

  const remaining = Math.max(order.quota_total - order.quota_used, 0);
  const devices = order.allowed_devices as Device[];
  const hasCookie = order.netflix_cookie_enc !== null;
  const statusInfo = STATUS_INFO[order.status] ?? STATUS_INFO.inactive;

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container-main flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm2-1h12l1.5 1.5L18 8H6L4.5 6.5 6 5z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight">Order Manager</span>
          </div>
          <form action="/api/order-logout" method="post">
            <button type="submit" className="btn-ghost h-9 px-3 text-sm text-muted-foreground">
              Keluar
            </button>
          </form>
        </div>
      </header>

      <div className="container-main py-8 sm:py-10">
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Order header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Order</p>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{order.order_number}</h1>
            </div>
            <span className={`badge px-3 py-1 text-xs ${statusInfo.className}`}>
              {statusInfo.label}
            </span>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="card p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Kuota tersisa
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums">{remaining}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                dari {order.quota_total} total
              </p>
            </div>
            <div className="card p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Layanan
              </p>
              <p className="mt-2 text-lg font-semibold capitalize">
                {order.service_status === "available"
                  ? "Tersedia"
                  : order.service_status === "maintenance"
                    ? "Perawatan"
                    : "Tidak tersedia"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {order.service_status === "available" ? "Siap digunakan" : "Sedang gangguan"}
              </p>
            </div>
          </div>

          {/* Devices */}
          <div className="card p-4 sm:p-5">
            <h2 className="text-sm font-semibold">Perangkat diizinkan</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {devices.map((d) => (
                <li
                  key={d}
                  className="rounded-full border bg-muted/40 px-3 py-1.5 text-sm font-medium"
                >
                  {DEVICE_LABELS[d] ?? d}
                </li>
              ))}
            </ul>
          </div>

          {/* Extract / cookie status */}
          {hasCookie ? (
            <ExtractPanel
              devices={devices}
              remaining={remaining}
              disabled={order.service_status === "unavailable" || order.status !== "active"}
            />
          ) : (
            <div className="card p-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-semibold">Cookie belum diisi</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Admin perlu mengisi cookie Netflix untuk order ini agar link login bisa dibuat.
              </p>
            </div>
          )}

          <p className="text-center text-xs text-muted-foreground">
            {hasCookie
              ? "Link login dibuat dari cookie order ini. Buka link, lalu login di aplikasi/situs resmi Netflix."
              : "Hubungi admin agar mengisi cookie di panel admin."}
          </p>
        </div>
      </div>
    </main>
  );
}