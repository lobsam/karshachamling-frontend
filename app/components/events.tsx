import { Link } from "react-router";

import { categoryLabel } from "../lib/categories";
import { eventWhen, ordinal } from "../lib/format";
import type { Event } from "../lib/types";
import { Bo } from "./content";
import { DateTile } from "./site";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const pad = (n: number) => String(n).padStart(2, "0");

/** The date tile shows the lunar date when there is one, else the Gregorian day (IST). */
function tile(e: Event): { label: string; value: string } {
  if (e.lunar_month) {
    const days = e.lunar_day ? (e.lunar_day_end ? `${e.lunar_day}–${e.lunar_day_end}` : pad(e.lunar_day)) : "—";
    return { label: `Month ${pad(e.lunar_month)}`, value: days };
  }
  if (e.start_at) {
    const d = new Date(new Date(e.start_at).getTime() + 5.5 * 3600 * 1000); // Asia/Kolkata
    return { label: MONTHS[d.getUTCMonth()], value: pad(d.getUTCDate()) };
  }
  return { label: "Date", value: "—" };
}

/** One row of the events calendar: date tile, title and summary, date note and link. */
export function EventRow({ event: e }: { event: Event }) {
  const t = tile(e);
  const when = eventWhen(e);
  const eyebrow = [categoryLabel(e.category), e.lunar_month ? `${ordinal(e.lunar_month)} lunar month` : ""]
    .filter(Boolean)
    .join("  /  ");
  return (
    <Link to={`/events/${e.slug}`} className="group flex flex-col gap-4 py-[26px] sm:flex-row sm:items-center sm:gap-[34px]">
      <DateTile label={t.label} value={t.value} />
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="kc-eyebrow text-[10px]">{eyebrow}</p>}
        <h3 className="mt-2 font-serif text-[1.5625rem] leading-[1.4] text-maroon-700 group-hover:underline">
          {e.title}
        </h3>
        <Bo text={e.title_bo} className="text-maroon-700" />
        {e.summary && <p className="mt-2 max-w-[480px] text-[15px] leading-[1.4]">{e.summary}</p>}
      </div>
      <div className="flex flex-col gap-2 sm:w-[300px] sm:items-end sm:text-right">
        <p className="text-[13px]">{e.start_at ? when.main : when.extra}</p>
        <p className="text-sm font-bold text-maroon-700">Details →</p>
      </div>
    </Link>
  );
}
