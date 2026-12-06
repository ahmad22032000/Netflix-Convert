/**
 * Normalisasi cookie Netflix dari 3 format ke header string
 * "name=value; name=value" yang dipakai endpoint token Netflix.
 *
 * Format yang didukung:
 * 1. JSON  — array Cookie-Editor [{name,value,domain}], objek {name:value},
 *            atau {cookies:[...]}
 * 2. Header string — "NetflixId=...; SecureNetflixId=..." (prefix "Cookie:" boleh)
 * 3. Netscape — baris tab-separated: domain, flag, path, secure, expiry, name, value
 *               (baris "#HttpOnly_netflix.com" dianggap cookie netflix, bukan komentar)
 *
 * Duplikat nama: nilai terakhir menang. Domain non-netflix dibuang bila ada.
 * Cookie HttpOnly/secure tidak membedakan cara kirim: endpoint token butuh header Cookie biasa.
 */

interface Pair {
  name: string;
  value: string;
}

const NETFLIX_DOMAIN = "netflix.com";

function isNetflixDomain(domain: string | undefined): boolean {
  if (!domain) return true; // tanpa domain: anggap dari export netflix
  return domain.replace(/^\./, "").includes(NETFLIX_DOMAIN);
}

function join(pairs: Pair[]): string {
  const map = new Map<string, string>();
  for (const p of pairs) map.set(p.name, p.value);
  return Array.from(map.entries())
    .map(([n, v]) => `${n}=${v}`)
    .join("; ");
}

function fromJson(parsed: unknown): string | null {
  let items: unknown[] | null = null;

  if (Array.isArray(parsed)) {
    items = parsed;
  } else if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.cookies)) {
      items = obj.cookies;
    } else {
      const pairs: Pair[] = [];
      for (const [name, value] of Object.entries(obj)) {
        if (typeof value === "string") pairs.push({ name, value });
      }
      return pairs.length ? join(pairs) : null;
    }
  }

  if (!items) return null;

  const pairs: Pair[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    if (typeof c.name !== "string" || typeof c.value !== "string") continue;
    if (!isNetflixDomain(typeof c.domain === "string" ? c.domain : undefined)) continue;
    pairs.push({ name: c.name, value: c.value });
  }
  return pairs.length ? join(pairs) : null;
}

function fromNetscape(text: string): string | null {
  const pairs: Pair[] = [];
  for (const line of text.split(/\r?\n/)) {
    let t = line.trim();
    if (!t) continue;

    // "#HttpOnly_netflix.com" = cookie httpOnly, bukan komentar biasa.
    if (t.startsWith("#HttpOnly_")) t = t.slice("#HttpOnly_".length);
    else if (t.startsWith("#")) continue;

    if (!t.includes("\t")) continue;
    const parts = t.split("\t");
    if (parts.length < 7) continue;

    const domain = parts[0];
    if (!isNetflixDomain(domain)) continue;

    const name = parts[5]?.trim();
    const value = parts.slice(6).join("\t");
    if (name) pairs.push({ name, value });
  }
  return pairs.length ? join(pairs) : null;
}

function fromHeader(text: string): string | null {
  const raw = text.replace(/^\s*cookie\s*:/i, "").trim();
  if (!raw.includes("=")) return null;

  const pairs: Pair[] = [];
  for (const part of raw.split(";")) {
    const p = part.trim();
    if (!p) continue;
    const eq = p.indexOf("=");
    if (eq <= 0) continue;
    const name = p.slice(0, eq).trim();
    const value = p.slice(eq + 1).trim();
    if (name) pairs.push({ name, value });
  }
  return pairs.length ? join(pairs) : null;
}

/**
 * @returns header cookie yang sudah dinormalisasi. Jika tak ada format yang
 *          dikenali, mengembalikan input apa adanya supaya error jelas di upstream.
 */
export function normalizeCookie(raw: string): string {
  const text = String(raw ?? "").trim();
  if (!text) return "";

  // 1. JSON (array/objek)
  if (text.startsWith("[") || text.startsWith("{")) {
    try {
      const normalized = fromJson(JSON.parse(text));
      if (normalized) return normalized;
    } catch {
      // bukan JSON valid -> coba format lain
    }
  }

  // 2. Netscape (tab-separated)
  if (text.includes("\t")) {
    const normalized = fromNetscape(text);
    if (normalized) return normalized;
  }

  // 3. Header string
  const header = fromHeader(text);
  if (header) return header;

  return text;
}
