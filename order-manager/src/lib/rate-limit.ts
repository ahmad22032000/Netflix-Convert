import "server-only";

import { headers } from "next/headers";

/**
 * Rate limiter in-memory per instance.
 *
 * ponytail: cukup untuk satu instance Vercel dan menahan brute force dasar;
 * hilang saat instance dingin dan tidak dibagi antar instance. Upgrade ke
 * Upstash Redis / Vercel KV saat butuh batas global yang andal.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

export function checkRateLimit(bucket: string): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const entry = buckets.get(bucket);

  if (!entry || entry.resetAt <= now) {
    buckets.set(bucket, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfter: 0 };
  }

  entry.count++;
  if (entry.count > MAX_REQUESTS) {
    return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

export async function clientKey(): Promise<string> {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown";
  return `validate:${ip}`;
}
