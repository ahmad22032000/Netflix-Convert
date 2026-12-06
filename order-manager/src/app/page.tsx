export default async function HomePage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen gradient-bg flex items-center justify-center px-4 pb-20">
      <div className="max-w-md w-full space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-900 flex items-center justify-center shadow-lg shadow-red-500/30">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6zm2-2h16l2 2-2 2H4l-2-2 2-2z"
                fill="currentColor"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-white tracking-wider">Netflix Order</span>
        </div>

        <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/20">
          <h2 className="text-2xl font-bold text-white text-balance mb-2">
            Masukkan nomor order Anda
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            Cek konfigurasi layanan dan ambil link login Netflix untuk order yang aktif.
          </p>

          <form action="/api/validate-order" method="post" className="space-y-4">
            {error && (
              <p
                role="alert"
                className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </p>
            )}

            <div className="space-y-2">
              <label htmlFor="orderNumber" className="block text-sm font-medium text-slate-300">
                Nomor Order
              </label>
              <input
                id="orderNumber"
                name="orderNumber"
                placeholder="NF001"
                autoComplete="off"
                required
                className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:border-transparent transition-all placeholder-slate-500 uppercase"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition-all hover:bg-red-500 active:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 shadow-lg shadow-red-600/20"
            >
              Lanjutkan
            </button>
          </form>
        </div>

        <p className="text-xs text-slate-500 text-center">
          Modul Order Manager — terpisah dari aplikasi cookie → nftoken lama.
        </p>
      </div>
    </main>
  );
}