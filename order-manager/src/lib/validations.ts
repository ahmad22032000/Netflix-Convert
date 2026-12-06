import { z } from "zod";

/** Nomor order: trim, huruf besar. Format: NF001 atau NF-2C65-12C3 (persis 2 segment @ 4 hex). */
export const orderNumberSchema = z
  .string()
  .trim()
  .transform((v) => v.toUpperCase())
  .pipe(
    z
      .string()
      .regex(
        /^NF(?:[0-9]{3,}|-[0-9A-F]{4}-[0-9A-F]{4})$/,
        "Format nomor order: NF001 atau NF-2C65-12C3"
      )
  );

export const redeemSchema = z.object({
  device: z.enum(["tv", "phone", "laptop"]),
  idempotencyKey: z.string().min(8).max(128)
});

export type RedeemInput = z.infer<typeof redeemSchema>;

/** Format nftoken yang diterima dari Netflix (base64 standar/url-safe, panjang wajar). */
export const nftokenSchema = z
  .string()
  .trim()
  .min(20)
  .max(4096)
  .regex(/^[A-Za-z0-9._+/=-]+$/, "Format nftoken tidak valid");
