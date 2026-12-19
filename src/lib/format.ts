const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹1,000 style; Indian digit grouping (₹1,00,000). */
export function formatInr(amount: number) {
  return `₹${inr.format(amount)}`;
}

export function formatRange(min: number, max: number) {
  return `${formatInr(min)}–${formatInr(max)}`;
}

/** Every date in the app is shown and entered in India Standard Time (UTC+05:30, no daylight saving). */
export const IST = "Asia/Kolkata";
const IST_OFFSET_MS = 330 * 60_000;

const dateFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, day: "numeric", month: "short", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST,
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const longFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, weekday: "short", day: "numeric", month: "short" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { timeZone: IST, hour: "numeric", minute: "2-digit", hour12: true });

export function formatDate(iso: string) {
  return dateFmt.format(new Date(iso));
}

/** "22 Dec, 9:00 pm IST" */
export function formatDateTime(iso: string) {
  return `${dateTimeFmt.format(new Date(iso))} IST`;
}

/** "9:00 pm" for a 24-hour "21:00". */
export function formatClock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return timeFmt.format(new Date(Date.UTC(2000, 0, 1, h, m) - IST_OFFSET_MS));
}

/** "Tue, 22 Dec at 9:00 pm IST" */
export function formatIstLong(date: Date) {
  return `${longFmt.format(date)} at ${timeFmt.format(date)} IST`;
}

/** The IST calendar date ("2026-12-22") and time ("21:00") of an instant. */
export function istParts(date: Date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MS).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

/** The instant of an IST date ("2026-12-22") and time ("21:00"); Invalid Date when incomplete. */
export function fromIst(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return new Date(NaN);
  return new Date(`${date}T${time}:00+05:30`);
}

/** Every half hour of the day: "00:00" … "23:30". */
export const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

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
