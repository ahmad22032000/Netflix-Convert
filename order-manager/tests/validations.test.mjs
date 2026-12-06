import { test } from "node:test";
import assert from "node:assert/strict";
import { orderNumberSchema, redeemSchema } from "../src/lib/validations.ts";

test("nomor order dinormalisasi ke huruf besar", () => {
  assert.equal(orderNumberSchema.parse("  nf005 "), "NF005");
});

test("nomor order format salah ditolak", () => {
  for (const bad of ["", "NF", "NF12", "AB001", "NF001; DROP", "nf-001"]) {
    assert.equal(orderNumberSchema.safeParse(bad).success, false, bad);
  }
});

test("device hanya tv/phone/laptop", () => {
  const base = { idempotencyKey: "12345678" };
  assert.equal(redeemSchema.safeParse({ ...base, device: "tv" }).success, true);
  assert.equal(redeemSchema.safeParse({ ...base, device: "phone" }).success, true);
  assert.equal(redeemSchema.safeParse({ ...base, device: "laptop" }).success, true);
  // Kosakata lama tidak valid di modul ini.
  assert.equal(redeemSchema.safeParse({ ...base, device: "web" }).success, false);
  assert.equal(redeemSchema.safeParse({ ...base, device: "mobile" }).success, false);
});

test("idempotency key wajib 8-128 karakter", () => {
  assert.equal(redeemSchema.safeParse({ device: "tv", idempotencyKey: "short" }).success, false);
  assert.equal(redeemSchema.safeParse({ device: "tv", idempotencyKey: "k".repeat(129) }).success, false);
});
