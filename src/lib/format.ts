const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹1,000 style; Indian digit grouping (₹1,00,000). */
export function formatInr(amount: number) {
  return `₹${inr.format(amount)}`;
}

export function formatRange(min: number, max: number) {
  return `${formatInr(min)}–${formatInr(max)}`;
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

export function formatDateTime(iso: string) {
  return dateTimeFmt.format(new Date(iso));
}

/** "2 days 4 hours", "3 hours 12 min", "45 min", "less than a minute". */
export function formatDuration(ms: number) {
  if (ms <= 60_000) return "less than a minute";
  const min = Math.floor(ms / 60_000);
  const days = Math.floor(min / 1440);
  const hours = Math.floor((min % 1440) / 60);
  const mins = min % 60;
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (days > 0) return hours ? `${plural(days, "day")} ${plural(hours, "hour")}` : plural(days, "day");
  if (hours > 0) return mins ? `${plural(hours, "hour")} ${mins} min` : plural(hours, "hour");
  return `${mins} min`;
}

const list = new Intl.ListFormat("en-IN", { style: "long", type: "conjunction" });
export function formatList(items: string[]) {
  return list.format(items);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}

/** Value for <input type="datetime-local"> in the user's local time. */
export function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Invite codes are exactly 10 case-sensitive characters from [A-Za-z0-9_-] (docs/api.md). */
export const INVITE_CODE = /^[A-Za-z0-9_-]{10}$/;

export function inviteUrl(code: string) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${origin}/join/${encodeURIComponent(code)}`;
}

const STORES: Record<string, string> = {
  "amazon.in": "Amazon",
  "amzn.in": "Amazon",
  "amzn.to": "Amazon",
  "flipkart.com": "Flipkart",
  "dl.flipkart.com": "Flipkart",
  "myntra.com": "Myntra",
  "nykaa.com": "Nykaa",
  "ajio.com": "AJIO",
  "meesho.com": "Meesho",
};

/** "Amazon", "Flipkart"… for known stores, otherwise "store". */
export function storeName(url: string) {
  try {
    return STORES[new URL(url).hostname.replace(/^www\./, "")] ?? "store";
  } catch {
    return "store";
  }
}
