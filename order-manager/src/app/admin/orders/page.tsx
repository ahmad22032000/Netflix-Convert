import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/admin-queries";
import Link from "next/link";
import { OrderTable } from "@/components/order-table";

export default async function OrdersPage() {
  await requireAdmin();
  const { orders } = await listOrders();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manajemen Order</h1>
          <p className="text-sm text-muted-foreground">Daftar semua order yang aktif di sistem.</p>
        </div>
        <Link
          href="/admin/orders/new"
          className="inline-flex items-center rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Buat Order
        </Link>
      </div>

      <div className="rounded-lg border">
        {orders.length ? (
          <OrderTable orders={orders} showActions />
        ) : (
          <p className="p-8 text-center text-sm text-muted-foreground">Belum ada order.</p>
        )}
      </div>
    </div>
  );
}
