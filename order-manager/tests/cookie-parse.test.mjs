import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeCookie } from "../src/lib/cookie-parse.ts";

const SAMPLE_JSON_ARRAY = JSON.stringify([
  { name: "NetflixId", value: "abc123", domain: ".netflix.com" },
  { name: "SecureNetflixId", value: "xyz789", domain: ".netflix.com" }
]);

const SAMPLE_JSON_OBJECT = JSON.stringify({
  NetflixId: "abc123",
  SecureNetflixId: "xyz789"
});

const SAMPLE_NETSCAPE =
  "#HttpOnly_netflix.com\n" +
  ".netflix.com\tTRUE\t/\tFALSE\t1234567890\tNetflixId\tabc123\n" +
  ".netflix.com\tTRUE\t/\tTRUE\t1234567890\tSecureNetflixId\txyz789\n";

const SAMPLE_HEADER = "NetflixId=abc123; SecureNetflixId=xyz789";
const SAMPLE_HEADER_WITH_PREFIX = "Cookie: NetflixId=abc123; SecureNetflixId=xyz789";

test("normalizeCookie JSON array", () => {
  const out = normalizeCookie(SAMPLE_JSON_ARRAY);
  assert.ok(out.includes("NetflixId=abc123"));
  assert.ok(out.includes("SecureNetflixId=xyz789"));
});

test("normalizeCookie JSON object", () => {
  const out = normalizeCookie(SAMPLE_JSON_OBJECT);
  assert.ok(out.includes("NetflixId=abc123"));
  assert.ok(out.includes("SecureNetflixId=xyz789"));
});

test("normalizeCookie Netscape format", () => {
  const out = normalizeCookie(SAMPLE_NETSCAPE);
  assert.ok(out.includes("NetflixId=abc123"));
  assert.ok(out.includes("SecureNetflixId=xyz789"));
});

test("normalizeCookie header string", () => {
  const out = normalizeCookie(SAMPLE_HEADER);
  assert.equal(out, "NetflixId=abc123; SecureNetflixId=xyz789");
});

test("normalizeCookie header with Cookie: prefix", () => {
  const out = normalizeCookie(SAMPLE_HEADER_WITH_PREFIX);
  assert.equal(out, "NetflixId=abc123; SecureNetflixId=xyz789");
});

test("normalizeCookie duplicate names -> last wins", () => {
  const json = JSON.stringify([
    { name: "NetflixId", value: "first", domain: ".netflix.com" },
    { name: "NetflixId", value: "second", domain: ".netflix.com" }
  ]);
  const out = normalizeCookie(json);
  assert.equal(out, "NetflixId=second");
});

test("normalizeCookie ignores non-netflix domain in JSON", () => {
  const json = JSON.stringify([
    { name: "OtherCookie", value: "xxx", domain: ".other.com" },
    { name: "NetflixId", value: "valid", domain: ".netflix.com" }
  ]);
  const out = normalizeCookie(json);
  assert.ok(!out.includes("OtherCookie"));
  assert.ok(out.includes("NetflixId=valid"));
});

test("normalizeCookie ignores non-netflix domain in Netscape", () => {
  const ns = ".other.com\tTRUE\t/\tFALSE\t1234567890\tOtherCookie\txxx\n" +
             ".netflix.com\tTRUE\t/\tFALSE\t1234567890\tNetflixId\tvalid";
  const out = normalizeCookie(ns);
  assert.ok(!out.includes("OtherCookie"));
  assert.ok(out.includes("NetflixId=valid"));
});

test("normalizeCookie returns input if unrecognized", () => {
  const out = normalizeCookie("garbage");
  assert.equal(out, "garbage");
});

test("normalizeCookie empty string", () => {
  assert.equal(normalizeCookie(""), "");
  assert.equal(normalizeCookie("   "), "");
});

test("normalizeCookie handles HttpOnly prefix line", () => {
  const ns = "#HttpOnly_netflix.com\n" +
             ".netflix.com\tTRUE\t/\tFALSE\t1234567890\tNetflixId\tabc123";
  const out = normalizeCookie(ns);
  assert.ok(out.includes("NetflixId=abc123"));
});