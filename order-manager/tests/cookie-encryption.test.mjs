import { test } from "node:test";
import assert from "node:assert/strict";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Salinan logika yang sama seperti src/lib/crypto.ts (yang memakai `server-only`).
const KEY_HEX = "a".repeat(64);

function key() {
  return Buffer.from(KEY_HEX, "hex");
}

function encryptCookie(plaintext) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return { enc: enc.toString("base64"), iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64") };
}

function decryptCookie(data) {
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(data.iv, "base64"));
  decipher.setAuthTag(Buffer.from(data.tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data.enc, "base64")), decipher.final()]).toString("utf8");
}

test("encrypt -> decrypt mengembalikan plaintext", () => {
  const plaintext = "NetflixId=abc; SecureNetflixId=def";
  const data = encryptCookie(plaintext);
  assert.equal(decryptCookie(data), plaintext);
});

test("ciphertext tidak mengandung plaintext", () => {
  const plaintext = "NetflixId=RAHASIA123";
  const data = encryptCookie(plaintext);
  assert.equal(Buffer.from(data.enc, "base64").includes(Buffer.from("RAHASIA123")), false);
});

test("IV berbeda tiap enkripsi", () => {
  const a = encryptCookie("x");
  const b = encryptCookie("x");
  assert.notEqual(a.iv, b.iv);
  assert.notEqual(a.enc, b.enc);
});

test("ciphertext dimodifikasi -> gagal (auth tag)", () => {
  const data = encryptCookie("NetflixId=abc");
  const tampered = Buffer.from(data.enc, "base64");
  tampered[0] ^= 0xff;
  assert.throws(() => decryptCookie({ ...data, enc: tampered.toString("base64") }));
});
