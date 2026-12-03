import { Link, NavLink, Outlet, useMatches } from "react-router";

import { SupportBand } from "../components/site";
import { publicApi } from "../lib/api";
import type { Route } from "./+types/site-layout";

// The "About" link goes to the history page created in /admin → Pages (slug "history" or "about")
const ABOUT_SLUGS = ["history", "about"];
const LEGAL_PAGES = [
  { slug: "terms-conditions", label: "Terms" },
  { slug: "privacy-policy", label: "Privacy Policy" },
];

export async function loader() {
  const [pages, projects] = await Promise.all([publicApi.pages(), publicApi.projects()]);
  const slugs = new Set(pages.map((p) => p.slug));
  const aboutSlug = ABOUT_SLUGS.find((s) => slugs.has(s));
  return {
    aboutPath: aboutSlug ? `/${aboutSlug}` : null,
    projects: projects.slice(0, 4).map((p) => ({ slug: p.slug, title: p.title })),
    // Legal pages are Pages in /admin; link only the ones that exist
    legal: LEGAL_PAGES.filter((l) => slugs.has(l.slug)),
  };
}

/** Routes can hide the "Preserve a living tradition" band with `export const handle = { supportBand: false }` */
type Handle = { supportBand?: boolean } | undefined;

// Used when the layout has no data: a URL that was not pre-rendered (served from the SPA
// fallback page) or a dev tab opened before this loader existed. The header/footer still render.
const NO_DATA: Route.ComponentProps["loaderData"] = { aboutPath: null, projects: [], legal: [] };

export default function SiteLayout({ loaderData }: Route.ComponentProps) {
  const { aboutPath, projects, legal } = loaderData ?? NO_DATA;
  const matches = useMatches();
  const showBand = !matches.some((m) => (m.handle as Handle)?.supportBand === false);
  const nav = [
    ...(aboutPath ? [{ to: aboutPath, label: "About" }] : []),
    { to: "/visit", label: "Visitor’s guide" },
    { to: "/news", label: "News" },
    { to: "/events", label: "Events" },
    { to: "/projects", label: "Projects" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="bg-cream">
        <div className="kc-container flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-[22px]">
          <Link to="/" className="leading-none">
            <span className="block font-serif text-[1.625rem] leading-[1.4] text-maroon-700">Karsha Chamling</span>
            <span className="mt-0.5 block text-[9px] uppercase tracking-[0.18em] text-gold">
              Monastery · Zanskar · Ladakh
            </span>
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-[30px] gap-y-2 text-sm">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-maroon-700 ${
                    isActive
                      ? "font-bold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-5 after:rounded-full after:bg-gold"
                      : "hover:underline"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/donate"
              className="rounded bg-maroon-700 px-[22px] py-[13px] font-bold text-cream hover:bg-maroon-800"
            >
              Donate ↗
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {showBand && <SupportBand />}

      <footer className="bg-ink text-footer-text">
        <div className="kc-container py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[385px_1fr_1fr_250px] lg:gap-16">
            <div>
              <p className="font-serif text-[1.75rem] leading-[1.55] text-cream">Karsha Chamling</p>
              <p className="mt-3.5 text-sm leading-[1.55]">
                A Buddhist monastery of the Gelug tradition,
                <br />
                in the Padum Valley of Zanskar, Ladakh.
              </p>
              <p className="mt-3.5 text-[11px] leading-[1.55]">
                Summer Philosophical Symposium
                <br />
                Culture &amp; Welfare Society
              </p>
            </div>
            <FooterColumn title="Explore">
              {aboutPath && <FooterLink to={aboutPath}>About the monastery</FooterLink>}
              <FooterLink to="/visit">Visitor’s guide</FooterLink>
              <FooterLink to="/news">News &amp; stories</FooterLink>
              <FooterLink to="/events">Events &amp; gatherings</FooterLink>
            </FooterColumn>
            <FooterColumn title="Our projects">
              {projects.map((p) => (
                <FooterLink key={p.slug} to={`/projects/${p.slug}`}>
                  {p.title}
                </FooterLink>
              ))}
              <FooterLink to="/donate">Support us →</FooterLink>
            </FooterColumn>
            <FooterColumn title="Contact">
              <p className="text-[13px] leading-[1.55]">
                <a href="mailto:info@karshachamling.org" className="hover:underline">
                  info@karshachamling.org
                </a>
                <br />
                <a href="tel:+916006947678" className="hover:underline">
                  (+91) 6006947678
                </a>
              </p>
              <p className="text-xs leading-[1.55]">
                Karsha Photang, Gonpa
                <br />
                Zanskar, Kargil District
                <br />
                UT Ladakh 194302, India
              </p>
              <FooterLink to="/contact">Send a message →</FooterLink>
            </FooterColumn>
          </div>
          <hr className="mt-8 border-0 border-t border-[#77585a]" />
          <div className="mt-8 flex flex-wrap justify-between gap-4 text-xs">
            <p>© Karsha Chamling, {new Date().getFullYear()}. All Rights Reserved.</p>
            <p className="flex gap-4">
              {legal.map((l) => (
                <Link key={l.slug} to={`/${l.slug}`} className="hover:underline">
                  {l.label}
                </Link>
              ))}
              <Link to="/contact" className="hover:underline">Contact</Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[10px] uppercase tracking-[0.12em] text-gold-light">{title}</p>
      {children}
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="text-[13px] leading-[1.55] hover:underline">
      {children}
    </Link>
  );
}
