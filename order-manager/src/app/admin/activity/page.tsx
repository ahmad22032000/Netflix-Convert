import { requireAdmin } from "@/lib/auth";
import { listActivity } from "@/lib/admin-queries";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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

      <div className="rounded-lg border">
        {logs.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Aktor</TableHead>
                <TableHead>Detail</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="whitespace-nowrap text-sm">
                    {new Date(l.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{l.action}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{l.order_id ? l.order_id.slice(0, 8) : "-"}</TableCell>
                  <TableCell className="text-sm">{l.actor_id ? l.actor_id.slice(0, 8) : "system"}</TableCell>
                  <TableCell className="max-w-md truncate text-sm text-muted-foreground">
                    {JSON.stringify(l.details)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="p-8 text-center text-sm text-muted-foreground">Belum ada aktivitas.</p>
        )}
      </div>
    </div>
  );
}
