import Link from "next/link";

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6">
      <nav className="mb-8 flex flex-wrap items-center gap-4 border-b pb-4 text-sm">
        <Link href="/admin" className="font-medium text-muted-foreground hover:text-foreground transition-colors">
          Dasbor
        </Link>
        <Link href="/admin/orders" className="font-medium text-muted-foreground hover:text-foreground transition-colors">
          Order
        </Link>
        <Link href="/admin/orders/new" className="font-medium text-muted-foreground hover:text-foreground transition-colors">
          Buat Order
        </Link>
        <Link href="/admin/activity" className="font-medium text-muted-foreground hover:text-foreground transition-colors">
          Aktivitas
        </Link>
        <form action="/api/auth/signout" method="post" className="ml-auto">
          <button type="submit" className="text-muted-foreground hover:text-destructive transition-colors">
            Keluar
          </button>
        </form>
      </nav>
      {children}
    </div>
  );
}