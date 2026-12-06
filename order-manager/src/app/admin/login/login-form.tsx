"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState(
    searchParams.get("error") === "unauthorized"
      ? "Akun ini tidak terdaftar sebagai admin (cek ADMIN_EMAILS)."
      : searchParams.get("error") === "credentials"
        ? "Email atau password salah."
        : searchParams.get("error") === "invalid"
          ? "Email dan password wajib diisi."
          : ""
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/signin-with-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password")
      })
    }).catch(() => null);

    setLoading(false);

    if (!res || !res.ok) {
      const json = res ? await res.json().catch(() => ({})) : {};
      setError(json.error ?? "Login gagal. Cek email dan password.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="glass-panel rounded-2xl p-8 shadow-2xl border border-white/10">
      <div className="space-y-2 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-900 flex items-center justify-center mb-4 shadow-lg shadow-red-500/20">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Masuk Admin</h1>
        <p className="text-sm text-slate-400">
          Gunakan akun Supabase Auth yang emailnya terdaftar di ADMIN_EMAILS.
        </p>
      </div>

      <form action="/api/auth/signin-with-password" method="post" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className="text-slate-300">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-11 bg-slate-900/50 border-slate-700 text-white placeholder-slate-500 focus-visible:ring-red-500"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-slate-300">Kata Sandi</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 bg-slate-900/50 border-slate-700 text-white placeholder-slate-500 focus-visible:ring-red-500"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-11 bg-red-600 hover:bg-red-500 text-white font-semibold shadow-lg shadow-red-600/20"
        >
          {loading ? "Masuk..." : "Masuk"}
        </Button>
      </form>
    </div>
  );
}
