import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll() as { name: string; value: string; options?: Record<string, unknown> }[],
        setAll: (cookiesToSet: {
          name: string;
          value: string;
          options?: Record<string, unknown>;
        }[]) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Dipanggil dari Server Component: cookie tidak bisa ditulis.
          }
        }
      }
    }
  );
}
