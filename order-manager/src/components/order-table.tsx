"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DEVICE_LABELS, type Device } from "@/types";

const STATUS_BADGE: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-muted text-muted-foreground",
  expired: "bg-destructive/10 text-destructive",
  archived: "bg-muted text-muted-foreground"
};

export interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  allowed_devices: string[];
  quota_total: number;
  quota_used: number;
  service_status: string;
}

export function OrderTable({ orders, showActions = false }: { orders: OrderRow[]; showActions?: boolean }) {
  const statusColor = useMemo(() => STATUS_BADGE, []);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nomor Order</TableHead>
          <TableHead>Perangkat</TableHead>
          <TableHead>Kuota</TableHead>
          <TableHead>Layanan</TableHead>
          <TableHead>Status</TableHead>
          {showActions && <TableHead>Aksi</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((o) => (
          <TableRow key={o.id}>
            <TableCell className="font-medium">{o.order_number}</TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {(o.allowed_devices as Device[]).map((d) => DEVICE_LABELS[d] ?? d).join(", ")}
            </TableCell>
            <TableCell className="text-sm">{`${o.quota_used} / ${o.quota_total}`}</TableCell>
            <TableCell className="text-sm capitalize text-muted-foreground">{o.service_status}</TableCell>
            <TableCell>
              <Badge className={statusColor[o.status] ?? statusColor.inactive}>{o.status}</Badge>
            </TableCell>
            {showActions && (
              <TableCell>
                <a href={`/admin/orders/${o.id}`} className="text-sm font-medium underline-offset-4 hover:underline">
                  Detail
                </a>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
