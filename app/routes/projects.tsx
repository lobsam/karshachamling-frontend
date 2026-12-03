import { Link } from "react-router";

import { Bo, CoverImage } from "../components/content";
import { Divider, FeatureCard, OutlineLink, PageIntro, PrimaryLink, SectionTitle } from "../components/site";
import { publicApi } from "../lib/api";
import type { Route } from "./+types/projects";

export function meta() {
  return [
    { title: "Projects — Karsha Chamling Monastery" },
    { name: "description", content: "Learning, practice and community projects supported by Karsha Chamling Monastery." },
  ];
}

export async function loader() {
  return publicApi.projects();
}

const HELP = [
  ["Give", "Make a donation", "Give online by card or UPI, or by bank transfer. Donations from India are tax-deductible under 80G.", "/donate", "Donate →"],
  ["Visit", "Come to Karsha", "See the monastery and its work for yourself, and join a festival in the monastery courtyard.", "/visit", "Visitor’s guide →"],
  ["Connect", "Stay in touch", "Write to the society to learn more about a project, share skills, or help spread the word.", "/contact", "Contact us →"],
];

export default function Projects({ loaderData: projects }: Route.ComponentProps) {
  const featured = projects.find((p) => p.is_featured) ?? null;
  const others = projects.filter((p) => p !== featured);
  return (
    <>
      <PageIntro
        crumbs={["Projects"]}
        title={"Our projects\nin Zanskar."}
        intro="Through the Summer Philosophical Symposium Culture & Welfare Society, the monastery supports learning, practice and community across Zanskar."
        aside="Learning  •  Practice  •  Community"
      />

      {projects.length === 0 && <p className="kc-container pb-16">No projects yet.</p>}

      {featured && (
        <section className="kc-container pb-24">
          <FeatureCard
            to={`/donate?project=${featured.slug}`}
            media={featured.cover_image}
            priority
            eyebrow="Current appeal"
            title={featured.title}
            summary={featured.summary}
            meta={<Link to={`/projects/${featured.slug}`} className="hover:underline">Read more about this project →</Link>}
            cta="Donate to the appeal →"
          />
        </section>
      )}

      {others.length > 0 && (
        <section className="kc-container pb-24">
          <SectionTitle title="Ongoing projects" aside="Supported by the society" />
          <div className="mt-10">
            {others.map((p, i) => (
              <div key={p.id}>
                <Divider />
                <div className={`flex flex-col gap-8 py-10 lg:items-center lg:gap-16 ${i % 2 ? "lg:flex-row-reverse" : "lg:flex-row"}`}>
                  {p.cover_image ? (
                    <CoverImage
                      media={p.cover_image}
                      sizes="(min-width: 1024px) 620px, 100vw"
                      className="aspect-[620/420] w-full rounded-md object-cover lg:w-[620px]"
                    />
                  ) : (
                    <div className="aspect-[620/420] w-full rounded-md bg-card lg:w-[620px]" />
                  )}
                  <div className="flex max-w-[560px] flex-col items-start gap-[18px]">
                    <p className="font-serif text-[1.375rem] text-gold">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="font-serif text-[2.25rem] leading-[1.25] text-maroon-700">{p.title}</h3>
                    <Bo text={p.title_bo} className="text-maroon-700" />
                    {p.summary && <p className="text-[17px] leading-[1.6]">{p.summary}</p>}
                    <div className="flex flex-wrap gap-3 pt-1.5">
                      <PrimaryLink to={`/donate?project=${p.slug}`}>Support this project →</PrimaryLink>
                      <OutlineLink to={`/projects/${p.slug}`}>Read more</OutlineLink>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-card py-[72px]">
        <div className="kc-container">
          <SectionTitle title="How you can help" aside="Get involved" />
          <div className="mt-[30px] grid gap-7 md:grid-cols-3">
            {HELP.map(([label, title, text, to, cta]) => (
              <Link key={label} to={to} className="group flex flex-col gap-3.5 rounded-lg bg-cream p-8">
                <p className="kc-eyebrow">{label}</p>
                <p className="font-serif text-[1.625rem] text-maroon-700">{title}</p>
                <p className="text-[15px] leading-[1.55]">{text}</p>
                <p className="text-sm font-bold text-maroon-700 group-hover:underline">{cta}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
