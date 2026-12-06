import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getOrder } from "@/lib/admin-queries";
import { EditOrderForm } from "./edit-order-form";
import { CookieForm } from "./cookie-form";
import type { Order } from "@/types";

export default async function OrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { order } = await getOrder(id);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Order {order.order_number}</h1>
        <p className="text-sm text-muted-foreground">Edit konfigurasi, kuota, dan status layanan.</p>
      </div>

      <CookieForm
        orderId={order.id}
        hasCookie={order.netflix_cookie_enc !== null}
        updatedAt={order.cookie_updated_at}
      />

      <EditOrderForm order={order as Order} />
    </div>
  );
}
