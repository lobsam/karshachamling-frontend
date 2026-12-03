import type { ReactNode } from "react";

import type { Media } from "../lib/types";

/** Responsive image using the backend's WebP sizes (400 / 1200 / 2000 px). */
export function CoverImage({
  media,
  sizes = "100vw",
  className = "",
  priority = false,
}: {
  media: Media;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const { urls } = media;
  const widths = { sm: Math.min(400, media.width), md: Math.min(1200, media.width), lg: Math.min(2000, media.width) };
  const srcSet = Array.from(
    new Map([
      [urls.sm, widths.sm],
      [urls.md, widths.md],
      [urls.lg, widths.lg],
    ]),
  )
    .map(([url, w]) => `${url} ${w}w`)
    .join(", ");
  return (
    <img
      src={urls.md}
      srcSet={srcSet}
      sizes={sizes}
      width={media.width}
      height={media.height}
      alt={media.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}

/** Article HTML from the backend (already sanitised on save). */
export function RichText({ html, lang }: { html: string; lang?: "bo" }) {
  if (!html) return null;
  return (
    <div
      lang={lang}
      className="prose max-w-none text-[17px] leading-[1.6] text-muted prose-headings:font-serif prose-headings:font-normal prose-headings:text-maroon-700 prose-p:text-muted prose-a:text-maroon-700 prose-strong:text-maroon-700 prose-blockquote:border-l-gold prose-blockquote:font-serif prose-blockquote:text-maroon-700 prose-img:rounded-md prose-li:text-muted"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Tibetan text shown under its English counterpart, when there is one. */
export function Bo({ text, className = "" }: { text: string; className?: string }) {
  if (!text) return null;
  return (
    <span lang="bo" className={`block ${className}`}>
      {text}
    </span>
  );
}

/** Category filter chips ("All" plus one per category that has items). */
export function FilterChips({
  options,
  value,
  onChange,
  allLabel = "All",
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  allLabel?: string;
}) {
  if (options.length === 0) return null;
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {[{ value: "", label: allLabel }, ...options].map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-[3px] border px-[18px] py-[9px] text-[13px] transition ${
            value === o.value
              ? "border-maroon-700 bg-maroon-700 font-bold text-cream"
              : "border-line text-maroon-700 hover:bg-card"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Small uppercase label above a title (category, "Featured"…). */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  if (!children) return null;
  return <p className={`kc-eyebrow ${className}`}>{children}</p>;
}

/** Shown for the build-time placeholder page (a section with no items yet). */
export function NotFoundMessage({ backTo, backLabel }: { backTo: string; backLabel: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl text-maroon-700">Page not found</h1>
      <p className="mt-4">The page you are looking for doesn't exist or has moved.</p>
      <a href={backTo} className="mt-8 inline-block text-maroon-700 underline">{backLabel}</a>
    </div>
  );
}
