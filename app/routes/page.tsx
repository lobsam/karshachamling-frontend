import { Bo, CoverImage, NotFoundMessage, RichText } from "../components/content";
import { PageIntro, PrimaryLink } from "../components/site";
import { publicApi } from "../lib/api";
import { loadBySlug } from "../lib/loaders";
import type { Route } from "./+types/page";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Page not found" }, { name: "robots", content: "noindex" }];
  return [
    { title: `${loaderData.title} — Karsha Chamling Monastery` },
    { name: "description", content: loaderData.summary },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  return loadBySlug(params.slug, publicApi.page);
}

/** Pages written in /admin → Pages (History, Privacy policy…). */
export default function ContentPage({ loaderData: p }: Route.ComponentProps) {
  if (!p) return <NotFoundMessage backTo="/" backLabel="← Home" />;
  return (
    <>
      <PageIntro
        crumbs={[p.title]}
        title={/[.!?]$/.test(p.title) ? p.title : `${p.title}.`}
        intro={
          <>
            {p.summary}
            <Bo text={p.title_bo} className="mt-2 text-2xl text-maroon-700" />
          </>
        }
      />
      {p.cover_image && (
        <section className="kc-container pb-16">
          <CoverImage
            media={p.cover_image}
            priority
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="aspect-[1280/560] w-full rounded-lg object-cover"
          />
          {p.cover_image.alt && <p className="mt-3 text-xs">{p.cover_image.alt}</p>}
        </section>
      )}
      <article className="kc-container grid gap-10 pb-24 lg:grid-cols-[200px_minmax(0,900px)] lg:justify-between xl:grid-cols-[240px_minmax(0,900px)]">
        <aside className="hidden flex-col items-start gap-4 lg:sticky lg:top-8 lg:flex lg:self-start">
          <p className="kc-eyebrow text-muted">Karsha Chamling</p>
          <PrimaryLink to="/donate">Support the monastery →</PrimaryLink>
        </aside>
        <div className="space-y-10">
          <RichText html={p.body} />
          <RichText html={p.body_bo} lang="bo" />
        </div>
      </article>
    </>
  );
}
