import "server-only";

import { cookies } from "next/headers";
import {
  createSessionToken,
  verifySessionToken,
  SESSION_TTL_SECONDS,
  type SessionPayload
} from "@/lib/session-token";

export const SESSION_COOKIE = "om_session";

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET wajib diisi, minimal 32 karakter");
  }
  return s;
}

export async function setSessionCookie(orderId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(orderId, secret()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Baca dan verifikasi sesi dari cookie. Null jika tidak ada / tidak valid. */
export async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? verifySessionToken(token, secret()) : null;
}
