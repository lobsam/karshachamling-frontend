import { Bo, CoverImage, NotFoundMessage, RichText } from "../components/content";
import { OutlineLink, PageIntro, PrimaryLink } from "../components/site";
import { publicApi } from "../lib/api";
import { loadBySlug } from "../lib/loaders";
import type { Route } from "./+types/project";

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: "Page not found" }, { name: "robots", content: "noindex" }];
  return [
    { title: `${loaderData.title} — Karsha Chamling Monastery` },
    { name: "description", content: loaderData.summary },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  return loadBySlug(params.slug, publicApi.project);
}

export default function ProjectPage({ loaderData: p }: Route.ComponentProps) {
  if (!p) return <NotFoundMessage backTo="/projects" backLabel="← All projects" />;
  return (
    <>
      <PageIntro
        crumbs={["Projects", p.title]}
        title={p.title}
        intro={
          <>
            {p.summary}
            <Bo text={p.title_bo} className="mt-2 text-2xl text-maroon-700" />
          </>
        }
        aside={p.is_featured ? "Current appeal" : "Our projects"}
      />
      {p.cover_image && (
        <section className="kc-container pb-[72px]">
          <CoverImage
            media={p.cover_image}
            priority
            sizes="(min-width: 1440px) 1280px, 100vw"
            className="aspect-[1280/560] w-full rounded-lg object-cover"
          />
        </section>
      )}
      <section className="kc-container grid gap-12 pb-24 lg:grid-cols-[minmax(0,760px)_320px] lg:justify-between xl:grid-cols-[minmax(0,760px)_400px]">
        <div className="space-y-10">
          <RichText html={p.body} />
          <RichText html={p.body_bo} lang="bo" />
        </div>
        <aside className="flex flex-col items-start gap-4 rounded-lg bg-card p-8 lg:sticky lg:top-8 lg:self-start">
          <p className="kc-eyebrow">Support this project</p>
          <p className="font-serif text-2xl leading-[1.3] text-maroon-700">Every gift, big or small, helps.</p>
          <p className="text-[15px] leading-[1.55]">
            Donations from India are tax-deductible under 80G of the Income Tax Act.
          </p>
          <PrimaryLink to={`/donate?project=${p.slug}`}>Donate to this project →</PrimaryLink>
          <OutlineLink to="/contact">Ask about it</OutlineLink>
        </aside>
      </section>
    </>
  );
}
