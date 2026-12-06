import { requireAdmin } from "@/lib/auth";
import { dashboardStats } from "@/lib/admin-queries";
import { Loader2, FileText, RefreshCw } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await dashboardStats();

  return (
    <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dasbor Admin</h1>
        <p className="text-muted-foreground text-sm">Ringkasan manajemen order.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {[
          { label: "Total Order", value: stats.totalOrders, icon: <FileText /> },
          { label: "Aktif", value: stats.activeOrders, icon: <Loader2 className="text-emerald-500" /> },
          { label: "Nonaktif", value: stats.inactiveOrders, icon: <Loader2 className="text-muted-foreground" /> },
          { label: "Kedaluwarsa", value: stats.expiredOrders, icon: <Loader2 className="text-destructive" /> },
          { label: "Redemption Sukses", value: stats.successRedemptions, icon: <RefreshCw /> },
          { label: "Kuota Terpakai", value: `${stats.quotaUsed} / ${stats.quotaTotal}`, icon: <FileText /> }
        ].map((card) => (
          <div key={card.label} className="rounded-lg border p-4 flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-medium">
                {card.icon}
              </div>
            </div>
            <p className="text-lg font-semibold">{card.value}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
