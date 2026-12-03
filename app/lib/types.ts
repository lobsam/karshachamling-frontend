// Shapes returned by the backend API (see karshachamling-backend/src/app/schemas.py)

export type Status = "draft" | "published";

export interface Media {
  id: number;
  filename: string;
  mime_type: string;
  width: number;
  height: number;
  size_bytes: number;
  alt: string;
  alt_bo: string;
  source_url: string | null;
  created_at: string;
  url: string;
  urls: { sm: string; md: string; lg: string; original: string };
}

export interface Content {
  id: number;
  slug: string;
  title: string;
  title_bo: string;
  summary: string;
  summary_bo: string;
  body: string;
  body_bo: string;
  status: Status;
  cover_image_id: number | null;
  cover_image: Media | null;
  created_at: string;
  updated_at: string;
  /** Admin responses only: who saved the item last */
  updated_by?: { id: number; name: string } | null;
}

export type NewsCategory = "" | "monastery-life" | "teachings" | "heritage" | "projects";
export type EventCategory = "" | "festival" | "prayer" | "observance" | "study";

export interface News extends Content {
  published_at: string | null;
  category: NewsCategory;
  is_featured: boolean;
}

export interface Event extends Content {
  /** null while only the Tibetan lunar date is known */
  start_at: string | null;
  end_at: string | null;
  /** "Gregorian date to be confirmed" */
  date_tbc: boolean;
  lunar_month: number | null;
  lunar_day: number | null;
  lunar_day_end: number | null;
  category: EventCategory;
  is_featured: boolean;
  location: string;
  location_bo: string;
}

export interface Project extends Content {
  position: number;
  is_featured: boolean;
}

export interface GuideSection extends Content {
  position: number;
}

export type Page = Content;

export interface Paginated<T> {
  items: T[];
  total: number;
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: "admin" | "editor";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Donation {
  id: number;
  source: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  amount_paise: number;
  currency: string;
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  donor_pan: string;
  donor_address: string;
  message: string;
  project_id: number | null;
  status: "created" | "paid" | "failed";
  created_at: string;
  paid_at: string | null;
}

export interface Dashboard {
  news_published: number;
  news_drafts: number;
  upcoming_events: number;
  projects_published: number;
  projects_drafts: number;
  guide_sections: number;
  media_count: number;
  unread_messages: number;
  donations_paid_count: number | null;
  donations_paid_total_paise: number | null;
}
