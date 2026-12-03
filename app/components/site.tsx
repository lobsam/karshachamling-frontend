// Building blocks of the public site, following the Figma design (Lora + DM Sans,
// maroon #6b292e, gold #9a6a26, cream #fbf8f1, 1280px content width).
import type { ReactNode } from "react";
import { Link } from "react-router";

import type { Media } from "../lib/types";
import { CoverImage } from "./content";

const BUTTON = "inline-flex items-center justify-center gap-1 rounded px-[22px] py-[13px] text-sm font-bold transition";

/** Solid maroon button ("Read the history →") */
export function PrimaryLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`${BUTTON} bg-maroon-700 text-cream hover:bg-maroon-800 ${className}`}>
      {children}
    </Link>
  );
}

/** Outlined maroon button ("Read our history") */
export function OutlineLink({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`${BUTTON} border border-maroon-700 text-maroon-700 hover:bg-maroon-50 ${className}`}>
      {children}
    </Link>
  );
}

export const buttonClass = (kind: "primary" | "outline" = "primary") =>
  `${BUTTON} ${kind === "primary" ? "bg-maroon-700 text-cream hover:bg-maroon-800" : "border border-maroon-700 text-maroon-700 hover:bg-maroon-50"} disabled:cursor-not-allowed disabled:opacity-50`;

/** Page heading block: breadcrumb, big two-line title, intro text and a small note on the right. */
export function PageIntro({
  crumbs,
  kicker,
  title,
  intro,
  aside,
  children,
}: {
  crumbs: string[];
  /** Replaces the breadcrumb (the home page shows "Monastery · Zanskar · Ladakh") */
  kicker?: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="kc-container pb-12 pt-10 md:pt-[58px]">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
        {kicker ?? (
          <>
            <Link to="/" className="hover:text-maroon-700">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c}>
                &nbsp;&nbsp;/&nbsp;&nbsp;{c}
              </span>
            ))}
          </>
        )}
      </p>
      <h1 className="mt-4 max-w-[1100px] whitespace-pre-line font-serif text-[2.75rem] leading-[1.25] text-maroon-700 md:mt-[18px] md:text-[4rem] md:leading-[1.4]">
        {title}
      </h1>
      {(intro || aside) && (
        <div className="mt-[18px] flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          {intro && <div className="max-w-[720px] text-lg leading-[1.4] text-muted">{intro}</div>}
          {aside && (
            <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-maroon-700">{aside}</div>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

/** "Stories, teachings & monastery life ……… FROM THE HEART OF ZANSKAR" */
export function SectionTitle({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-2">
      <h2 className="font-serif text-[1.75rem] leading-[1.4] text-maroon-700 md:text-[2.125rem]">{title}</h2>
      {aside && <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">{aside}</div>}
    </div>
  );
}

/** Large image + text card on the sand-coloured background ("History of Karsha Chamling Monastery"). */
export function FeatureCard({
  to,
  media,
  eyebrow,
  title,
  summary,
  meta,
  cta,
  priority = false,
}: {
  to: string;
  media: Media | null;
  eyebrow: ReactNode;
  title: string;
  summary?: string;
  meta?: ReactNode;
  cta?: string;
  priority?: boolean;
}) {
  return (
    <div className="grid overflow-hidden rounded-lg bg-card md:grid-cols-[742fr_538fr]">
      {media ? (
        <CoverImage
          media={media}
          priority={priority}
          sizes="(min-width: 1280px) 742px, (min-width: 768px) 58vw, 100vw"
          className="aspect-[742/440] h-full w-full object-cover"
        />
      ) : (
        <div className="aspect-[742/440] bg-line/60" />
      )}
      <div className="flex flex-col gap-[18px] p-6 md:px-10 md:py-9">
        <p className="kc-eyebrow">{eyebrow}</p>
        <h2 className="font-serif text-[1.75rem] leading-[1.3] text-maroon-700 md:text-[2rem]">{title}</h2>
        {summary && <p className="max-w-[448px] leading-[1.4]">{summary}</p>}
        {meta && <p className="text-[13px] font-medium text-maroon-700">{meta}</p>}
        {cta && (
          <div>
            <PrimaryLink to={to}>{cta}</PrimaryLink>
          </div>
        )}
      </div>
    </div>
  );
}

/** Photo card with eyebrow, title, summary and a small meta line ("Tibetan Buddhism Lineages"). */
export function StoryCard({
  to,
  media,
  eyebrow,
  title,
  summary,
  meta,
}: {
  to: string;
  media: Media | null;
  eyebrow?: ReactNode;
  title: string;
  summary?: string;
  meta?: ReactNode;
}) {
  return (
    <Link to={to} className="group flex flex-col gap-[14px]">
      {media ? (
        <CoverImage
          media={media}
          sizes="(min-width: 1280px) 408px, (min-width: 768px) 33vw, 100vw"
          className="aspect-[408/240] w-full rounded-md object-cover"
        />
      ) : (
        <div className="aspect-[408/240] w-full rounded-md bg-card" />
      )}
      {eyebrow && <p className="kc-eyebrow text-[10px]">{eyebrow}</p>}
      <h3 className="font-serif text-[1.5625rem] leading-[1.4] text-maroon-700 group-hover:underline">{title}</h3>
      {summary && <p className="line-clamp-3 text-[15px] leading-[1.4]">{summary}</p>}
      {meta && <p className="text-xs">{meta}</p>}
    </Link>
  );
}

/** Date tile in the events calendar: small label over a big number ("MONTH 05 / 28–29"). */
export function DateTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-28 w-[98px] flex-none flex-col items-center justify-center rounded-[5px] bg-card text-center">
      <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-gold">{label}</span>
      <span className={`font-serif leading-tight text-maroon-700 ${value.length > 3 ? "text-[1.6rem]" : "text-[2.25rem]"}`}>
        {value}
      </span>
    </div>
  );
}

/** Hairline divider */
export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-line ${className}`} />;
}

/** Sand-coloured call to action above the footer. */
export function SupportBand() {
  return (
    <section className="bg-sand">
      <div className="kc-container flex flex-col gap-6 py-[52px] md:flex-row md:items-center md:justify-between">
        <div className="max-w-[660px]">
          <h2 className="font-serif text-[1.75rem] leading-[1.45] text-maroon-700 md:text-[2.125rem]">
            Preserve a living tradition.
          </h2>
          <p className="mt-2.5 leading-[1.45] text-maroon-700">
            Support the monastery’s projects and cultural heritage in Zanskar.
          </p>
        </div>
        <div>
          <PrimaryLink to="/donate" className="px-6 py-3.5">
            Support Karsha Chamling →
          </PrimaryLink>
        </div>
      </div>
    </section>
  );
}

/** Email, phone and address of the monastery. */
export function ContactDetails() {
  return (
    <dl className="flex flex-col gap-[22px]">
      {[
        ["Email", <a href="mailto:info@karshachamling.org" className="hover:underline">info@karshachamling.org</a>],
        ["Phone", <a href="tel:+916006947678" className="hover:underline">(+91) 6006947678</a>],
        ["Address", <>Karsha Photang, Gonpa, Zanskar<br />Kargil District, UT Ladakh 194302, India</>],
      ].map(([label, value]) => (
        <div key={label as string}>
          <dt className="kc-eyebrow">{label}</dt>
          <dd className="mt-1.5 text-maroon-700">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
