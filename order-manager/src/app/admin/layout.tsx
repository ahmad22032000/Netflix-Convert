import Link from "next/link";

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="container-main flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm2-1h12l1.5 1.5L18 8H6L4.5 6.5 6 5z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight">Order Manager</span>
          </div>
          <nav className="flex flex-wrap items-center gap-1">
            <Link href="/admin" className="btn-ghost h-9 px-3 text-sm">
              Dasbor
            </Link>
            <Link href="/admin/orders" className="btn-ghost h-9 px-3 text-sm">
              Order
            </Link>
            <Link href="/admin/orders/new" className="btn-ghost h-9 px-3 text-sm">
              Buat Order
            </Link>
            <Link href="/admin/activity" className="btn-ghost h-9 px-3 text-sm">
              Aktivitas
            </Link>
            <form action="/api/auth/signout" method="post">
              <button type="submit" className="btn-ghost h-9 px-3 text-sm text-muted-foreground">
                Keluar
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="container-main py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}