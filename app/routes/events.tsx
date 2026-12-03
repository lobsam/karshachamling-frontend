import { useState } from "react";
import { Link } from "react-router";

import { FilterChips } from "../components/content";
import { EventRow } from "../components/events";
import { Divider, FeatureCard, PageIntro, SectionTitle } from "../components/site";
import { publicApi } from "../lib/api";
import { EVENT_CATEGORIES, categoryLabel } from "../lib/categories";
import { eventWhen } from "../lib/format";
import type { Event } from "../lib/types";
import type { Route } from "./+types/events";

export function meta() {
  return [{ title: "Events & Festivals — Karsha Chamling Monastery" }];
}

export async function loader() {
  const [upcoming, calendar, past] = await Promise.all([
    publicApi.events("upcoming", 100),
    publicApi.events("upcoming", 100, "lunar"),
    publicApi.events("past", 30),
  ]);
  return {
    // Events with a Gregorian date, soonest first
    dated: upcoming.items.filter((e) => e.start_at),
    // Events known only by their Tibetan lunar date: the monastery's annual calendar
    calendar: calendar.items.filter((e) => !e.start_at),
    past: past.items,
  };
}

export default function Events({ loaderData }: Route.ComponentProps) {
  const { dated, calendar, past } = loaderData;
  const [category, setCategory] = useState("");
  const featured = [...dated, ...calendar].find((e) => e.is_featured);
  const used = new Set([...dated, ...calendar, ...past].map((e) => e.category));
  const options = EVENT_CATEGORIES.filter((c) => used.has(c.value));
  const show = (list: Event[]) => list.filter((e) => !category || e.category === category);
  const when = featured ? eventWhen(featured) : null;

  return (
    <>
      <PageIntro
        crumbs={["Events"]}
        title={"Sacred traditions.\nShared moments."}
        intro="Discover the prayers, festivals, and gatherings that shape the spiritual year at Karsha Chamling."
        aside="The Gelug tradition, in Zanskar"
      />

      {featured && when && (
        <section className="kc-container pb-16">
          <FeatureCard
            to={`/events/${featured.slug}`}
            media={featured.cover_image}
            priority
            eyebrow={<>{categoryLabel(featured.category) || "Annual festival"}&nbsp;&nbsp;•&nbsp;&nbsp;Living tradition</>}
            title={featured.title}
            summary={featured.summary}
            meta={
              <>
                {when.main}
                {when.extra && <span className="block font-normal text-muted">{when.extra}</span>}
              </>
            }
            cta="Details & enquiries →"
          />
        </section>
      )}

      <section className="kc-container pb-16">
        <SectionTitle title="The monastery’s annual calendar" aside="Traditional observances" />
        <div className="mt-[26px]">
          <FilterChips options={options} value={category} onChange={setCategory} allLabel="All gatherings" />
        </div>
        <EventList events={show([...dated, ...calendar])} empty="No upcoming events in this category." />
        <div className="mt-[26px] flex flex-col gap-4 rounded-lg bg-card px-7 py-6 md:flex-row md:items-center md:gap-7">
          <p className="font-serif text-[1.375rem] text-maroon-700 md:w-[268px]">Before you make the journey</p>
          <p className="flex-1">
            Dates follow the Tibetan lunar calendar. Contact the monastery for the current schedule.
          </p>
          <Link to="/contact" className="text-sm font-bold text-maroon-700 hover:underline">
            Contact us →
          </Link>
        </div>
      </section>

      {past.length > 0 && (
        <section className="kc-container pb-20">
          <SectionTitle title="Past events" />
          <EventList events={show(past)} empty="No past events in this category." />
        </section>
      )}
    </>
  );
}

function EventList({ events, empty }: { events: Event[]; empty: string }) {
  if (events.length === 0) return <p className="mt-8">{empty}</p>;
  return (
    <div className="mt-6">
      {events.map((e) => (
        <div key={e.id}>
          <Divider />
          <EventRow event={e} />
        </div>
      ))}
      <Divider />
    </div>
  );
}
