import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const isForm = contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data");

  let email: unknown;
  let password: unknown;

  if (isForm) {
    const form = await request.formData();
    email = form.get("email");
    password = form.get("password");
  } else {
    const json = await request.json().catch(() => ({}));
    email = json?.email;
    password = json?.password;
  }

  // Kegagalan selalu redirect tanpa membawa kredensial apa pun di URL.
  const fail = (status: number) => {
    if (!isForm) {
      return NextResponse.json(
        { error: status === 400 ? "Email dan password wajib diisi" : "Email atau password salah" },
        { status }
      );
    }
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("error", status === 400 ? "invalid" : "credentials");
    return NextResponse.redirect(url, { status: 303 });
  };

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return fail(400);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return fail(401);
  }

  if (!isForm) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.redirect(new URL("/admin", request.url), { status: 303 });
}
