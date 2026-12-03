// Dates are stored in UTC; show them in Indian Standard Time for visitors and staff.
// Strings are assembled from parts so the build (Node) and the browser produce exactly the
// same text — different ICU versions word "toLocaleString" output differently, which would
// break React hydration of the pre-rendered pages.
const TZ = "Asia/Kolkata";

const dateParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parts(iso: string) {
  const p = Object.fromEntries(
    dateParts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  ) as Record<string, string>;
  return { day: p.day, month: p.month, year: p.year, time: `${p.hour}:${p.minute}` };
}

/** "23 November 2026" */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const p = parts(iso);
  return `${p.day} ${p.month} ${p.year}`;
}

/** "10 January 2099, 09:00" */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const p = parts(iso);
  return `${p.day} ${p.month} ${p.year}, ${p.time}`;
}

/** 1 → "1st", 22 → "22nd", 12 → "12th" */
export function ordinal(n: number): string {
  const tens = n % 100;
  const suffix =
    tens >= 11 && tens <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${n}${suffix}`;
}

interface EventDates {
  start_at: string | null;
  end_at: string | null;
  date_tbc: boolean;
  lunar_month: number | null;
  lunar_day: number | null;
  lunar_day_end: number | null;
}

/** "28–29 · 5th Tibetan lunar month", or "" when the event has no lunar date */
export function formatLunarDate(e: Pick<EventDates, "lunar_month" | "lunar_day" | "lunar_day_end">): string {
  if (!e.lunar_month) return "";
  const month = `${ordinal(e.lunar_month)} Tibetan lunar month`;
  if (!e.lunar_day) return month;
  const days = e.lunar_day_end ? `${e.lunar_day}–${e.lunar_day_end}` : String(e.lunar_day);
  return `${days} · ${month}`;
}

/**
 * When an event happens, as a main line plus an optional second line:
 * the Gregorian date when known, otherwise the lunar date with "Gregorian date to be confirmed".
 */
export function eventWhen(e: EventDates): { main: string; extra: string } {
  const lunar = formatLunarDate(e);
  if (!e.start_at) {
    return { main: lunar, extra: "Gregorian date to be confirmed" };
  }
  const main = `${formatDateTime(e.start_at)}${e.end_at ? ` – ${formatDateTime(e.end_at)}` : ""}`;
  const extra = [lunar, e.date_tbc ? "date to be confirmed" : ""].filter(Boolean).join(" · ");
  return { main, extra };
}

/** "₹1,234.00" (Indian digit grouping) */
export function formatInr(paise: number | null | undefined): string {
  const rupees = (paise ?? 0) / 100;
  const [whole, frac] = rupees.toFixed(2).split(".");
  // Indian grouping: last 3 digits, then groups of 2
  const grouped = whole.replace(/(\d)(?=(\d\d)+\d$)/g, "$1,");
  return `₹${grouped}.${frac}`;
}
