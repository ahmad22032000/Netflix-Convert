export type Device = "tv" | "phone" | "laptop";

export const DEVICES: Device[] = ["tv", "phone", "laptop"];

export const DEVICE_LABELS: Record<Device, string> = {
  tv: "TV",
  phone: "HP",
  laptop: "Laptop"
};

export type OrderStatus = "active" | "inactive" | "expired" | "archived";

export type ServiceStatus = "available" | "maintenance" | "unavailable";

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  allowed_devices: Device[];
  quota_total: number;
  quota_used: number;
  service_reference: string | null;
  service_status: ServiceStatus;
  starts_at: string | null;
  expires_at: string | null;
  customer_note: string | null;
  deleted_at: string | null;
  netflix_cookie_enc: string | null;
  netflix_cookie_iv: string | null;
  netflix_cookie_tag: string | null;
  cookie_updated_at: string | null;
  cookie_updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Redemption {
  id: string;
  order_id: string;
  device_type: Device;
  idempotency_key: string;
  status: "success" | "rejected" | "cancelled";
  redeemed_at: string;
  created_at: string;
}

export type RedeemResult =
  | { ok: true; status: "success"; quota_remaining: number; idempotent_replay?: boolean }
  | {
      ok: false;
      reason: "invalid" | "inactive" | "expired" | "device_not_allowed" | "quota_exhausted";
    };
