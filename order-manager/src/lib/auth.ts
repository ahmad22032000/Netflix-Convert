import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

export interface AdminUser {
  id: string;
  email: string;
}

/**
 * Verifikasi admin di server: sesi Supabase valid DAN email ada di allowlist
 * ADMIN_EMAILS. Dipakai di layout /admin dan di setiap server action.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/admin/login");
  }

  const allowlist = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (!allowlist.includes(user.email.toLowerCase())) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }

  // Pastikan user juga terdaftar di admin_users (dipakai RLS is_admin()).
  const admin = createAdminClient();
  const { data: row } = await admin
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!row) {
    await admin.from("admin_users").insert({ id: user.id, role: "admin" });
  }

  return { id: user.id, email: user.email };
}
