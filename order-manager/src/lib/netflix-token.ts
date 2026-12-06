import "server-only";

import https from "node:https";
import qs from "node:querystring";

import { nftokenSchema } from "@/lib/validations";
import { normalizeCookie } from "@/lib/cookie-parse";

/**
 * Generator nftoken Netflix untuk modul Order Manager.
 *
 * Cookie selalu berasal dari database (terenkripsi), didekripsi di server,
 * dinormalisasi (JSON / header string / Netscape), dan hanya dipakai untuk
 * memanggil endpoint token Netflix. Cookie tidak pernah dikirim ke client.
 */

const ESN =
  "NFAPPL-02-IPHONE8=1-PXA-02026U9VV5O8AUKEAEO8PUJETCGDD4PQRI9DEB3MDLEMD0EACM4CS78LMD334MN3MQ3NMJ8SU9O9MVGS6BJCURM1PH1MUTGDPF4S4200";

const QUERY_PARAMS = {
  appVersion: "15.48.1",
  device_type: "NFAPPL-02-",
  esn: ESN,
  idiom: "phone",
  iosVersion: "15.8.5",
  isTablet: "false",
  languages: "en-US",
  locale: "en-US",
  maxDeviceWidth: "375",
  model: "saget",
  modelType: "IPHONE8-1",
  odpAware: "true",
  path: '["account","token","default"]',
  pathFormat: "graph",
  pixelDensity: "2.0",
  progressive: "false",
  responseFormat: "json"
};

const TARGET_URL =
  "https://ios.prod.ftl.netflix.com/iosui/user/15.48?" + qs.stringify(QUERY_PARAMS);
const REQUEST_TIMEOUT_MS = 15000;

export type NetflixErrorCode = "AUTH" | "NETWORK" | "UPSTREAM";

export class NetflixTokenError extends Error {
  code: NetflixErrorCode;

  constructor(message: string, code: NetflixErrorCode) {
    super(message);
    this.name = "NetflixTokenError";
    this.code = code;
  }
}

function tokenFrom(json: unknown): string | null {
  try {
    const value = json as { value?: { account?: { token?: { default?: { token?: string } } } } };
    return value.value?.account?.token?.default?.token ?? null;
  } catch {
    return null;
  }
}

/**
 * Buat nftoken dari cookie Netflix. Menerima JSON, header string, atau Netscape
 * (dinormalisasi dulu). Cookie tidak pernah ditulis ke log.
 * @throws {NetflixTokenError} AUTH (sesi ditolak), NETWORK (tidak terjangkau), UPSTREAM (respons rusak)
 */
export function generateToken(cookieStr: string): Promise<string> {
  const normalized = normalizeCookie(cookieStr);

  if (!normalized || !normalized.includes("=")) {
    return Promise.reject(new NetflixTokenError("Format cookie tidak dikenali.", "AUTH"));
  }

  return new Promise((resolve, reject) => {
    const options: https.RequestOptions = {
      method: "GET",
      headers: {
        "User-Agent": "Argo/15.48.1 (iPhone; iOS 15.8.5; Scale/2.00)",
        Accept: "*/*",
        Cookie: normalized,
        "x-netflix.request.routing": JSON.stringify({
          path: "/nq/mobile/nqios/~15.48.0/user",
          control_tag: "iosui_argo"
        }),
        "x-netflix.client.type": "argo",
        "x-netflix.client.ftl.esn": ESN
      },
      timeout: REQUEST_TIMEOUT_MS
    };

    const req = https.request(TARGET_URL, options, (response) => {
      let data = "";
      response.on("data", (chunk) => (data += chunk));
      response.on("end", () => {
        let json: unknown = null;
        try {
          json = JSON.parse(data);
        } catch {
          return reject(new NetflixTokenError("Respons Netflix tidak terbaca.", "UPSTREAM"));
        }

        const token = tokenFrom(json);
        if (token) {
          // Token dari upstream tidak pernah dipercaya mentah: validasi format.
          const valid = nftokenSchema.safeParse(token);
          if (!valid.success) {
            return reject(new NetflixTokenError("Token Netflix tidak valid.", "UPSTREAM"));
          }
          return resolve(valid.data);
        }

        reject(new NetflixTokenError("Cookie ditolak Netflix (sesi kedaluwarsa).", "AUTH"));
      });
    });

    req.setTimeout(REQUEST_TIMEOUT_MS, () => {
      req.destroy();
      reject(new NetflixTokenError("Koneksi ke Netflix timeout.", "NETWORK"));
    });

    req.on("error", () => {
      reject(new NetflixTokenError("Gagal menghubungi Netflix.", "NETWORK"));
    });

    req.end();
  });
}
