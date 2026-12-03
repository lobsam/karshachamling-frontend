import { useState } from "react";

import { FilterChips } from "../components/content";
import { FeatureCard, PageIntro, SectionTitle, StoryCard } from "../components/site";
import { publicApi } from "../lib/api";
import { NEWS_CATEGORIES, categoryLabel } from "../lib/categories";
import { formatDate } from "../lib/format";
import type { Route } from "./+types/news";

export function meta() {
  return [{ title: "News — Karsha Chamling Monastery" }];
}

export async function loader() {
  return (await publicApi.news(1, 100)).items;
}

export default function NewsList({ loaderData: news }: Route.ComponentProps) {
  const [category, setCategory] = useState("");
  const featured = news.find((n) => n.is_featured) ?? null;
  const used = new Set(news.map((n) => n.category));
  const options = NEWS_CATEGORIES.filter((c) => used.has(c.value));
  const shown = news.filter((n) => n !== featured && (!category || n.category === category));

  return (
    <>
      <PageIntro
        crumbs={["News"]}
        title={"News from\nKarsha Chamling."}
        intro="Stories of Buddhist learning, living heritage, and monastic life from the Padum Valley of Zanskar, Ladakh."
        aside="Wisdom • Compassion • Community"
      />

      {featured && (
        <section className="kc-container pb-16">
          <FeatureCard
            to={`/news/${featured.slug}`}
            media={featured.cover_image}
            priority
            eyebrow={<>{categoryLabel(featured.category) || "Our heritage"}&nbsp;&nbsp;•&nbsp;&nbsp;Featured story</>}
            title={featured.title}
            summary={featured.summary}
            meta={formatDate(featured.published_at)}
            cta="Read the story →"
          />
        </section>
      )}

      <section className="kc-container pb-[72px]">
        <SectionTitle title="Stories, teachings & monastery life" aside="From the heart of Zanskar" />
        <div className="mt-[30px]">
          <FilterChips options={options} value={category} onChange={setCategory} allLabel="All stories" />
        </div>
        {news.length === 0 && <p className="mt-8">No news yet.</p>}
        {news.length > 0 && shown.length === 0 && <p className="mt-8">No other stories in this category yet.</p>}
        <div className="mt-[30px] grid gap-x-7 gap-y-12 md:grid-cols-3">
          {shown.map((n) => (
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
    </>
  );
}
