import { useRouteLoaderData } from "react-router";

import { Bo, CoverImage, RichText } from "../components/content";
import { EventRow } from "../components/events";
import { ContactDetails, Divider, OutlineLink, PageIntro, PrimaryLink, SectionTitle, StoryCard } from "../components/site";
import { ApiError, publicApi } from "../lib/api";
import { categoryLabel } from "../lib/categories";
import { formatDate } from "../lib/format";
import type { Route } from "./+types/home";
import type { loader as layoutLoader } from "./site-layout";

export function meta() {
  return [
    { title: "Karsha Chamling Monastery — Zanskar, Ladakh" },
    {
      name: "description",
      content: "Karsha Chamling, the largest monastery of the Gelug tradition in the Zanskar valley, Ladakh.",
    },
  ];
}

export async function loader() {
  const [home, news, events, projects] = await Promise.all([
    publicApi.page("home").catch((e) => (e instanceof ApiError && e.status === 404 ? null : Promise.reject(e))),
    publicApi.news(1, 3),
    publicApi.events("upcoming", 3),
    publicApi.projects(),
  ]);
  return { home, news: news.items, events: events.items, projects: projects.slice(0, 3) };
}

// Key dates from the monastery's history (see the History page)
const FACTS = [
  ["1030", "Founded by the translator Lotsawa Phakpa Sherab"],
  ["1443", "Summer retreat and core rituals introduced by Sherab Sangpo"],
  ["1760", "Held by the Ngari Tulku lineage ever since"],
  ["311", "Volumes of the Kangyur and Tengyur in the lower hall"],
];

export default function Home({ loaderData }: Route.ComponentProps) {
  const { home, news, events, projects } = loaderData;
  const aboutPath = useRouteLoaderData<typeof layoutLoader>("routes/site-layout")?.aboutPath;

  return (
    <>
      <PageIntro
        crumbs={[]}
        kicker="Monastery  ·  Zanskar  ·  Ladakh"
        title={home?.title || "Welcome to\nKarsha Chamling."}
        intro={
          <>
            {home?.summary ||
              "Zanskar Valley’s biggest monastery of the Gelug tradition, rising above the Padum Valley of Zanskar, Ladakh."}
            <Bo text={home?.title_bo ?? ""} className="mt-2 text-maroon-700" />
          </>
        }
        aside={
          <div className="flex flex-wrap gap-3 normal-case tracking-normal">
            <PrimaryLink to="/donate">Support us →</PrimaryLink>
            {aboutPath && <OutlineLink to={aboutPath}>Read our history</OutlineLink>}
          </div>
        }
      />

      {home?.cover_image && (
        <section className="kc-container pb-[72px]">
          <CoverImage
            media={home.cover_image}
            priority
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="aspect-[1280/600] w-full rounded-lg object-cover"
          />
          {home.cover_image.alt && <p className="mt-3 text-xs">{home.cover_image.alt}</p>}
        </section>
      )}

      <section className="kc-container pb-20">
        <div className="grid gap-10 lg:grid-cols-[480px_1fr] lg:gap-20">
          <div className="flex flex-col items-start gap-[18px]">
            <p className="kc-eyebrow">About the monastery</p>
            <h2 className="font-serif text-[2.5rem] leading-[1.3] text-maroon-700">
              A home of the Gelug
              <br />
              tradition in Zanskar
            </h2>
            {aboutPath && <PrimaryLink to={aboutPath} className="mt-1.5">Read the history →</PrimaryLink>}
          </div>
          <div className="max-w-[700px] text-[17px] leading-[1.55]">
            {home?.body ? (
              <RichText html={home.body} />
            ) : (
              <p>
                Karsha Chamling is the largest monastery of the Gelug tradition in the Zanskar Valley. It
                looks out over the Padum Valley of Ladakh, where the Doda River flows through the heart of
                Zanskar.
              </p>
            )}
            <p className="mt-[18px] text-[15px] text-maroon-700">
              This website is brought to you by the Summer Philosophical Symposium Culture &amp; Welfare
              Society, based at Karsha Gonpa in Zanskar.
            </p>
          </div>
        </div>
        <Divider className="mt-12" />
        <dl className="mt-8 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {FACTS.map(([n, label]) => (
            <div key={n}>
              <dt className="font-serif text-[2.75rem] leading-[1.2] text-maroon-700">{n}</dt>
              <dd className="mt-1.5 max-w-[240px] text-[13px] leading-[1.4]">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {news.length > 0 && (
        <section className="kc-container pb-20">
          <SectionTitle title="Stories, teachings & monastery life" aside="From the heart of Zanskar" />
          <div className="mt-[30px] grid gap-7 md:grid-cols-3">
            {news.map((n) => (
              <StoryCard
                key={n.id}
                to={`/news/${n.slug}`}
                media={n.cover_image}
                eyebrow={categoryLabel(n.category)}
                title={n.title}
                summary={n.summary}
                meta={<>{formatDate(n.published_at)}&nbsp;&nbsp;·&nbsp;&nbsp;Read article →</>}
              />
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="kc-container pb-[88px]">
          <SectionTitle title="Our projects" aside="Support our work" />
          <div className="mt-[30px] grid gap-7 md:grid-cols-3">
            {projects.map((p) => (
              <StoryCard
                key={p.id}
                to={`/projects/${p.slug}`}
                media={p.cover_image}
                eyebrow={p.is_featured ? "Current appeal" : "Our projects"}
                title={p.title}
                summary={p.summary}
                meta={<span className="text-[13px] font-bold text-maroon-700">Support this project →</span>}
              />
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="bg-card py-[72px]">
          <div className="kc-container">
            <SectionTitle title="Upcoming at the monastery" aside="Traditional observances" />
            <div className="mt-4">
              {events.map((e, i) => (
                <div key={e.id}>
                  {i > 0 && <Divider />}
                  <EventRow event={e} />
                </div>
              ))}
            </div>
            <OutlineLink to="/events" className="mt-4">
              See the annual calendar →
            </OutlineLink>
          </div>
        </section>
      )}

      <section className="kc-container py-[88px]">
        <div className="flex flex-col justify-between gap-10 rounded-lg border border-line p-8 md:flex-row md:p-12">
          <div className="flex max-w-[560px] flex-col items-start gap-4">
            <p className="kc-eyebrow">Plan a visit</p>
            <h2 className="font-serif text-[2.125rem] leading-[1.3] text-maroon-700">A mindful visit begins here.</h2>
            <p className="leading-[1.55]">
              The monastery welcomes visitors to the Padum Valley. Festival dates follow the Tibetan lunar
              calendar, so please contact the monastery before you travel.
            </p>
            <div className="flex flex-wrap gap-3">
              <PrimaryLink to="/visit">Visitor’s guide →</PrimaryLink>
              <OutlineLink to="/events">See events</OutlineLink>
            </div>
          </div>
          <ContactDetails />
        </div>
      </section>
    </>
  );
}
