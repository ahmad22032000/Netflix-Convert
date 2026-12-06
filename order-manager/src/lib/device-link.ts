/**
 * Mapping perangkat order (tv|phone|laptop) ke path login Netflix.
 * Hanya membangun link; tidak menyentuh cookie.
 */
export type DeviceKind = "tv" | "phone" | "laptop";

const DEVICE_PATHS: Record<DeviceKind, string> = {
  tv: "/tv2",
  phone: "/unsupported",
  laptop: "/"
};

export function buildDeviceLink(device: DeviceKind, token: string): string {
  const path = DEVICE_PATHS[device] ?? "/";
  return `https://netflix.com${path}?nftoken=${encodeURIComponent(token)}`;
}
