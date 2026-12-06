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
          <p className="text-sm text-muted-foreground">Daftar semua order di sistem.</p>
        </div>
        <Link href="/admin/orders/new" className="btn-primary h-10">
          Buat Order
        </Link>
      </div>

      <div className="card">
        {orders.length ? (
          <OrderTable orders={orders} showActions />
        ) : (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Belum ada order. Klik "Buat Order" untuk memulai.
          </div>
        )}
      </div>
    </div>
  );
}