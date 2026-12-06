import { test } from "node:test";
import assert from "node:assert/strict";
import { createSessionToken, verifySessionToken, SESSION_TTL_SECONDS } from "../src/lib/session-token.ts";

const SECRET = "x".repeat(40);
const NOW = 1_800_000_000_000;

test("token valid bolak-balik", () => {
  const token = createSessionToken("order-123", SECRET, NOW);
  const payload = verifySessionToken(token, SECRET, NOW);
  assert.equal(payload?.orderId, "order-123");
  assert.equal(payload?.exp, Math.floor(NOW / 1000) + SESSION_TTL_SECONDS);
});

test("token kedaluwarsa ditolak", () => {
  const token = createSessionToken("order-123", SECRET, NOW);
  const later = NOW + (SESSION_TTL_SECONDS + 1) * 1000;
  assert.equal(verifySessionToken(token, SECRET, later), null);
});

test("secret salah ditolak", () => {
  const token = createSessionToken("order-123", SECRET, NOW);
  assert.equal(verifySessionToken(token, "y".repeat(40), NOW), null);
});

test("payload diubah -> signature tidak cocok", () => {
  const token = createSessionToken("order-123", SECRET, NOW);
  const [, signature] = token.split(".");
  const forgedBody = Buffer.from(JSON.stringify({ orderId: "other", exp: 9_999_999_999 })).toString("base64url");
  assert.equal(verifySessionToken(`${forgedBody}.${signature}`, SECRET, NOW), null);
});

test("format rusak ditolak tanpa throw", () => {
  for (const bad of ["", "abc", "abc.def", ".", "a.b.c"]) {
    assert.equal(verifySessionToken(bad, SECRET, NOW), null);
  }
});
