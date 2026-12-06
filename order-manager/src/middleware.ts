import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Hanya /admin/* yang butuh sesi Supabase. Halaman publik tidak kena
  // middleware sama sekali agar cepat.
  matcher: ["/admin/:path*"]
};