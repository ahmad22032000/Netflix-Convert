export default async function HomePage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b">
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
          <a
            href="/admin/login"
            className="btn-ghost h-9 px-3 text-sm text-muted-foreground"
          >
            Admin
          </a>
        </div>
      </header>

      {/* Hero */}
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            </div>
            <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Masuk ke akun order Anda
            </h1>
            <p className="text-balance text-sm text-muted-foreground sm:text-base">
              Masukkan nomor order untuk melihat status layanan dan membuat link login Netflix.
            </p>
          </div>

          <div className="card p-6 sm:p-8">
            <form action="/api/validate-order" method="post" className="space-y-5">
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"
                >
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="orderNumber" className="label-text">
                  Nomor Order
                </label>
                <input
                  id="orderNumber"
                  name="orderNumber"
                  placeholder="NF001"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  required
                  className="input-field h-11 text-base uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal"
                />
                <p className="text-xs text-muted-foreground">Contoh: NF001, NF002, …</p>
              </div>

              <button type="submit" className="btn-primary h-11 w-full text-base">
                Lanjutkan
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Link login hanya bisa dibuat jika admin sudah mengisi cookie untuk order Anda.
          </p>
        </div>
      </div>

      <footer className="border-t">
        <div className="container-main flex h-14 items-center justify-center text-xs text-muted-foreground">
          Order Manager — modul terpisah dari aplikasi cookie → nftoken.
        </div>
      </footer>
    </main>
  );
}