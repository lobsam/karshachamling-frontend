// Category values match the backend (see karshachamling/src/app/schemas.py). The website
// shows them as filter chips on the News and Events pages.
import type { EventCategory, NewsCategory } from "./types";

export const NEWS_CATEGORIES: { value: Exclude<NewsCategory, "">; label: string }[] = [
  { value: "monastery-life", label: "Monastery life" },
  { value: "teachings", label: "Teachings" },
  { value: "heritage", label: "Heritage" },
  { value: "projects", label: "Projects" },
];

export const EVENT_CATEGORIES: { value: Exclude<EventCategory, "">; label: string }[] = [
  { value: "festival", label: "Festival" },
  { value: "prayer", label: "Prayer" },
  { value: "observance", label: "Observance" },
  { value: "study", label: "Study" },
];

/** "teachings" → "Teachings"; "" → "" */
export function categoryLabel(value: string): string {
  return [...NEWS_CATEGORIES, ...EVENT_CATEGORIES].find((c) => c.value === value)?.label ?? "";
}
