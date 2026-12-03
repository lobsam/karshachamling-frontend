import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";

import { PLACEHOLDER_SLUG } from "./app/lib/placeholder";

// The public site is pre-rendered to static HTML at build time (good for SEO and speed).
// /admin is a client-side app served from the SPA fallback page.
// Publishing in /admin triggers a Cloudflare Pages rebuild, which picks up new content.

const env = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "");
const API_URL = (env.VITE_API_URL || "http://localhost:8787").replace(/\/$/, "");

async function slugs(path: string): Promise<string[]> {
  const res = await fetch(`${API_URL}${path}`).catch((e) => {
    throw new Error(`Prerender: cannot reach the API at ${API_URL} (${e}). Is it running?`);
  });
  if (!res.ok) throw new Error(`Prerender: ${API_URL}${path} returned ${res.status}`);
  const data = await res.json();
  const items: { slug: string }[] = Array.isArray(data) ? data : data.items;
  return items.map((i) => i.slug);
}

// `react-router build` must fail loudly if the API is down (never deploy an empty site).
// `react-router dev` also calls prerender() (on every page request, see vite.config.ts) — there,
// a missing API must not take the whole dev server (and /admin) down with it.
const IS_BUILD = process.argv.includes("build");

/** Page slugs that are shown inside another page, or that a fixed route already uses */
const RESERVED_PAGE_SLUGS = new Set(["home", "donate", "contact", "news", "events", "projects", "visit"]);

/** At least one path per dynamic route — see app/lib/placeholder.ts */
const orPlaceholder = (slugList: string[]) => (slugList.length ? slugList : [PLACEHOLDER_SLUG]);

export default {
  ssr: false,
  // Opt in to React Router v8 behaviour now (silences the "Future Flag Warning" lines in `npm run dev`)
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
    v8_passThroughRequests: true,
    v8_trailingSlashAwareDataRequests: true,
  },
  async prerender({ getStaticPaths }) {
    const staticPaths = getStaticPaths().filter((p) => !p.startsWith("/admin"));
    let news: string[] = [];
    let events: string[] = [];
    let projects: string[] = [];
    let pages: string[] = [];
    try {
      [news, events, projects, pages] = await Promise.all([
        slugs("/news?limit=100"),
        slugs("/events?when=all&limit=100"),
        slugs("/projects"),
        slugs("/pages"),
      ]);
    } catch (e) {
      if (IS_BUILD) throw e;
      console.warn(`[dev] ${(e as Error).message} — continuing without content pages.`);
    }
    return [
      ...staticPaths,
      ...orPlaceholder(news).map((s) => `/news/${s}`),
      ...orPlaceholder(events).map((s) => `/events/${s}`),
      ...orPlaceholder(projects).map((s) => `/projects/${s}`),
      // "home" is the home page text; "donate" holds the bank details shown on /donate
      ...orPlaceholder(pages.filter((s) => !RESERVED_PAGE_SLUGS.has(s))).map((s) => `/${s}`),
    ];
  },
} satisfies Config;
