import { Link } from "react-router";

import { Bo, CoverImage, NotFoundMessage, RichText } from "../components/content";
import { PageIntro, SectionTitle, StoryCard } from "../components/site";
import { publicApi } from "../lib/api";
import { categoryLabel } from "../lib/categories";
import { formatDate } from "../lib/format";
import { loadBySlug } from "../lib/loaders";
import type { Route } from "./+types/news-item";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData?.item) return [{ title: "Page not found" }, { name: "robots", content: "noindex" }];
  return [
    { title: `${loaderData.item.title} — Karsha Chamling Monastery` },
    { name: "description", content: loaderData.item.summary },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const [item, latest] = await Promise.all([loadBySlug(params.slug, publicApi.newsItem), publicApi.news(1, 4)]);
  return { item, more: latest.items.filter((n) => n.slug !== params.slug).slice(0, 3) };
}

export default function NewsItem({ loaderData }: Route.ComponentProps) {
  const { item: n, more } = loaderData;
  if (!n) return <NotFoundMessage backTo="/news" backLabel="← All news" />;
  const category = categoryLabel(n.category);
  return (
    <>
      <PageIntro
        crumbs={["News", ...(category ? [category] : [])]}
        title={n.title}
        intro={
          <>
            {n.summary}
            <Bo text={n.title_bo} className="mt-2 text-2xl text-maroon-700" />
          </>
        }
        aside={[formatDate(n.published_at), category].filter(Boolean).join("   ·   ")}
      />
      {n.cover_image && (
        <section className="kc-container pb-16">
          <CoverImage
            media={n.cover_image}
            priority
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="aspect-[1280/620] w-full rounded-lg object-cover"
          />
          {n.cover_image.alt && <p className="mt-3 text-xs">{n.cover_image.alt}</p>}
        </section>
      )}
      <article className="kc-container grid gap-10 pb-24 lg:grid-cols-[220px_minmax(0,760px)] lg:justify-between xl:grid-cols-[280px_minmax(0,760px)]">
        <aside className="flex flex-col gap-3.5 lg:sticky lg:top-8 lg:self-start">
          <p className="kc-eyebrow text-muted">Published</p>
          <p className="text-sm text-maroon-700">{formatDate(n.published_at)}</p>
          {category && <p className="text-sm text-maroon-700">{category}</p>}
          <Link to="/news" className="mt-4 text-[13px] font-bold text-maroon-700 hover:underline">
            ← Back to all news
          </Link>
        </aside>
        <div className="space-y-10">
          <RichText html={n.body} />
          <RichText html={n.body_bo} lang="bo" />
        </div>
      </article>
      {more.length > 0 && (
        <section className="bg-card py-[72px]">
          <div className="kc-container">
            <SectionTitle title="More stories" aside="From the heart of Zanskar" />
            <div className="mt-[30px] grid gap-7 md:grid-cols-3">
              {more.map((m) => (
                <StoryCard
                  key={m.id}
                  to={`/news/${m.slug}`}
                  media={m.cover_image}
                  eyebrow={categoryLabel(m.category)}
                  title={m.title}
                  summary={m.summary}
                  meta={<>{formatDate(m.published_at)}&nbsp;&nbsp;·&nbsp;&nbsp;Read article →</>}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
