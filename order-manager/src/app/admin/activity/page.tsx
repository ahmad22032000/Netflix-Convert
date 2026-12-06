import { requireAdmin } from "@/lib/auth";
import { listActivity } from "@/lib/admin-queries";
import { ActivityTable } from "./activity-table";

export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  await requireAdmin();
  const { logs } = await listActivity();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Riwayat Aktivitas</h1>
        <p className="text-sm text-muted-foreground">200 aktivitas terakhir.</p>
      </div>

      <div className="card">
        <ActivityTable logs={logs} />
      </div>
    </div>
  );
}