import { Link } from "react-router";

import { Bo, CoverImage, RichText } from "../components/content";
import { Divider, PageIntro, PrimaryLink } from "../components/site";
import { publicApi } from "../lib/api";
import type { Route } from "./+types/visit";

export function meta() {
  return [
    { title: "Visitor’s guide — Karsha Chamling Monastery" },
    { name: "description", content: "How to reach Karsha, when to visit, where to stay and etiquette." },
  ];
}

export async function loader() {
  return publicApi.guide();
}

export default function Visit({ loaderData: sections }: Route.ComponentProps) {
  return (
    <>
      <PageIntro
        crumbs={["Visitor’s guide"]}
        title={"Visiting\nKarsha Chamling."}
        intro="Practical notes for a mindful visit to the monastery above the Padum Valley in Zanskar, Ladakh."
        aside="Please contact the monastery before travelling"
      />

      <section className="kc-container grid gap-12 pb-24 lg:grid-cols-[240px_1fr] lg:gap-20">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-8 flex flex-col gap-3.5">
            <p className="kc-eyebrow text-muted">On this page</p>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.slug}`} className="text-sm text-maroon-700 hover:underline">
                {s.title}
              </a>
            ))}
            <div className="pt-4">
              <PrimaryLink to="/contact">Ask the monastery →</PrimaryLink>
            </div>
          </nav>
        </aside>
        <div className="max-w-[900px]">
          {sections.length === 0 && <p>Coming soon.</p>}
          {sections.map((s, i) => (
            <section key={s.id} id={s.slug} className="scroll-mt-8">
              {i > 0 && <Divider className="mb-14 mt-16" />}
              <p className="font-serif text-xl text-gold">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 font-serif text-[2.125rem] leading-[1.3] text-maroon-700">{s.title}</h2>
              <Bo text={s.title_bo} className="text-xl text-maroon-700" />
              {s.summary && <p className="mt-4 text-lg leading-[1.5]">{s.summary}</p>}
              {s.cover_image && (
                <CoverImage
                  media={s.cover_image}
                  sizes="(min-width: 1024px) 900px, 100vw"
                  className="mt-6 aspect-[900/500] w-full rounded-md object-cover"
                />
              )}
              <div className="mt-6 space-y-8">
                <RichText html={s.body} />
                <RichText html={s.body_bo} lang="bo" />
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="kc-container pb-[88px]">
        <div className="flex flex-col gap-4 rounded-lg bg-card px-7 py-6 md:flex-row md:items-center md:gap-7">
          <p className="font-serif text-[1.375rem] text-maroon-700 md:w-[300px]">Questions before you travel?</p>
          <p className="flex-1">
            Write to the monastery to confirm festival dates and arrangements before making the journey to Zanskar.
          </p>
          <Link to="/contact" className="text-sm font-bold text-maroon-700 hover:underline">
            Contact us →
          </Link>
        </div>
      </section>
    </>
  );
}
