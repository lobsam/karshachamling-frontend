import { Link } from "react-router";

import { Bo, CoverImage, NotFoundMessage, RichText } from "../components/content";
import { Divider, PageIntro, PrimaryLink } from "../components/site";
import { publicApi } from "../lib/api";
import { categoryLabel } from "../lib/categories";
import { eventWhen, formatLunarDate, ordinal } from "../lib/format";
import { loadBySlug } from "../lib/loaders";
import type { Route } from "./+types/event";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Page not found" }, { name: "robots", content: "noindex" }];
  return [
    { title: `${loaderData.title} — Karsha Chamling Monastery` },
    { name: "description", content: loaderData.summary },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  return loadBySlug(params.slug, publicApi.event);
}

export default function EventPage({ loaderData: e }: Route.ComponentProps) {
  if (!e) return <NotFoundMessage backTo="/events" backLabel="← All events" />;
  const when = eventWhen(e);
  const lunar = formatLunarDate(e);
  const category = categoryLabel(e.category);
  const eyebrow = [category, e.lunar_month ? `${ordinal(e.lunar_month)} lunar month` : ""].filter(Boolean).join("  /  ");

  const details: [string, React.ReactNode][] = [
    ...(lunar ? [["Date", lunar] as [string, string]] : []),
    ["Gregorian date", e.start_at ? when.main : "To be confirmed. Please check with the monastery."],
    ...(e.location ? [["Location", <>{e.location}<Bo text={e.location_bo} /></>] as [string, React.ReactNode]] : []),
    ...(category ? [["Type", category] as [string, string]] : []),
  ];

  return (
    <>
      <PageIntro
        crumbs={["Events", e.title]}
        title={/[.!?]$/.test(e.title) ? e.title : `${e.title}.`}
        intro={
          <>
            {e.summary}
            <Bo text={e.title_bo} className="mt-2 text-2xl text-maroon-700" />
          </>
        }
        aside={eyebrow || lunar || when.main}
      />

      {e.cover_image && (
        <section className="kc-container pb-[72px]">
          <CoverImage
            media={e.cover_image}
            priority
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="aspect-[1280/600] w-full rounded-lg object-cover"
          />
          {e.cover_image.alt && <p className="mt-3 text-xs">{e.cover_image.alt}</p>}
        </section>
      )}

      <section className="kc-container grid gap-12 pb-24 lg:grid-cols-[minmax(0,760px)_320px] lg:justify-between xl:grid-cols-[minmax(0,760px)_440px]">
        <div className="space-y-10">
          <RichText html={e.body} />
          <RichText html={e.body_bo} lang="bo" />
          {!e.body && !e.body_bo && <p className="text-lg">{e.summary}</p>}
        </div>
        <aside className="flex flex-col gap-6 lg:sticky lg:top-8 lg:self-start">
          <div className="flex flex-col gap-4 rounded-lg bg-card p-8">
            <p className="kc-eyebrow">Event details</p>
            {details.map(([label, value]) => (
              <div key={label}>
                <Divider className="mb-4" />
                <p className="text-[10px] font-bold uppercase tracking-[0.06em]">{label}</p>
                <p className="mt-1.5 text-maroon-700">{value}</p>
              </div>
            ))}
            <Divider />
            <PrimaryLink to="/contact">Enquire about this event →</PrimaryLink>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-line px-8 py-7">
            <p className="font-serif text-2xl text-maroon-700">Plan your visit</p>
            <p className="text-[15px] leading-[1.55]">
              Getting to Zanskar, altitude and what to bring: read the visitor’s guide before you travel.
            </p>
            <Link to="/visit" className="text-sm font-bold text-maroon-700 hover:underline">
              Visitor’s guide →
            </Link>
          </div>
        </aside>
      </section>
    </>
  );
}
