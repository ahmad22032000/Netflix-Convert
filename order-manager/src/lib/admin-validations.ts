import { z } from "zod";

const deviceSchema = z.enum(["tv", "phone", "laptop"]);
const statusSchema = z.enum(["active", "inactive", "expired", "archived"]);
const serviceStatusSchema = z.enum(["available", "maintenance", "unavailable"]);

export const createOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^NF(?:[0-9]{3,}|-[0-9A-Z]+(?:-[0-9A-Z]+)*)$/, "Format: NF001 atau NF-2C65-12C3"),
  status: statusSchema.default("active"),
  allowedDevices: z.array(deviceSchema).min(1, "Pilih minimal satu perangkat"),
  quotaTotal: z.coerce.number().int().min(1).max(10000).default(1),
  serviceReference: z
    .string()
    .trim()
    .regex(/^REF-[A-Za-z0-9-]+$/, "Format: REF-CONTO-001")
    .nullable()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v === "" ? null : v)),
  serviceStatus: serviceStatusSchema.default("available"),
  customerNote: z.string().trim().max(1000).optional().or(z.literal("")).transform((v) => (v === "" ? null : v))
});

export const updateOrderSchema = createOrderSchema.omit({ orderNumber: true }).partial();
