import { requireAdmin } from "@/lib/auth";
import { dashboardStats, listActivity } from "@/lib/admin-queries";
import { ActivityFeed } from "./activity-feed";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await dashboardStats();
  const { logs } = await listActivity();

  const cards = [
    { label: "Total Order", value: stats.totalOrders },
    { label: "Aktif", value: stats.activeOrders },
    { label: "Nonaktif", value: stats.inactiveOrders },
    { label: "Kedaluwarsa", value: stats.expiredOrders },
    { label: "Redemption Sukses", value: stats.successRedemptions },
    { label: "Kuota Terpakai", value: `${stats.quotaUsed} / ${stats.quotaTotal}` }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dasbor Admin</h1>
        <p className="text-sm text-muted-foreground">Ringkasan manajemen order.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {c.label}
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-0">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-sm font-semibold">Aktivitas Terbaru</h2>
          <Link href="/admin/activity" className="text-xs font-medium text-primary hover:underline">
            Lihat semua
          </Link>
        </div>
        <ActivityFeed logs={logs.slice(0, 8)} />
      </div>
    </div>
  );
}