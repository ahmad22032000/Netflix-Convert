import { requireAdmin } from "@/lib/auth";
import { NewOrderForm } from "./new-order-form";

export default async function NewOrderPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Buat Order Baru</h1>
        <p className="text-sm text-muted-foreground">
          Isi data order dan cookie sekaligus agar tidak bolak-balik.
        </p>
      </div>
      <NewOrderForm />
    </div>
  );
}