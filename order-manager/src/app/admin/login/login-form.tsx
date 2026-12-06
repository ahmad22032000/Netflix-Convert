"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/ui/toast";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState(
    searchParams.get("error") === "unauthorized"
      ? "Akun ini tidak terdaftar sebagai admin."
      : searchParams.get("error") === "credentials"
        ? "Email atau kata sandi salah."
        : searchParams.get("error") === "invalid"
          ? "Email dan kata sandi wajib diisi."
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
      const message = json.error ?? "Login gagal. Cek email dan kata sandi.";
      setError(message);
      notify("Login gagal", { description: message, variant: "error" });
      return;
    }

    notify("Login berhasil", { description: "Selamat datang kembali." });
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="card p-8 sm:p-10">
      <div className="mb-8 space-y-2">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Masuk Admin</h1>
      </div>

      <form action="/api/auth/signin-with-password" method="post" onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email" className="label-text">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input-field h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="label-text">
            Kata Sandi
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input-field h-11"
          />
        </div>

        <Button type="submit" disabled={loading} className="btn-primary h-11 w-full">
          {loading ? "Masuk..." : "Masuk"}
        </Button>
      </form>
    </div>
  );
}