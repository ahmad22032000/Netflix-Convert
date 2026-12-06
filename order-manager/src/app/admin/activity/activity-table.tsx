"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ACTION_LABELS: Record<string, string> = {
  "order.created": "Order dibuat",
  "order.updated": "Order diubah",
  "order.archived": "Order diarsipkan",
  "cookie.updated": "Cookie disimpan",
  "cookie.deleted": "Cookie dihapus"
};

export function ActivityTable({ logs }: { logs: Array<any> }) {
  const [filter, setFilter] = useState("");

  const filtered = useMemo(
    () =>
      filter
        ? logs.filter(
            (l) =>
              l.action.toLowerCase().includes(filter.toLowerCase()) ||
              (l.order_id ?? "").toLowerCase().includes(filter.toLowerCase())
          )
        : logs,
    [logs, filter]
  );

  if (logs.length === 0) {
    return <p className="p-8 text-center text-sm text-muted-foreground">Belum ada aktivitas.</p>;
  }

  return (
    <div>
      <div className="border-b p-3">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Cari aksi atau order…"
          className="input-field h-9 max-w-xs text-sm"
        />
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Waktu</TableHead>
              <TableHead>Aksi</TableHead>
              <TableHead>Order</TableHead>
              <TableHead>Aktor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                  {new Date(l.created_at).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {ACTION_LABELS[l.action] ?? l.action}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {l.order_id ? l.order_id.slice(0, 8) : "-"}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {l.actor_id ? l.actor_id.slice(0, 8) : "system"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {filtered.length === 0 && (
        <p className="p-6 text-center text-sm text-muted-foreground">Tidak ada hasil untuk "{filter}".</p>
      )}
    </div>
  );
}