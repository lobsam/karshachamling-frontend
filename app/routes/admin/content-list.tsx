import { useState } from "react";
import { Form, Link, useRevalidator, useSearchParams } from "react-router";

import { Alert, Button, EmptyState, Input, PageHeader, Select, StatusBadge } from "../../components/admin/ui";
import { adminApi, errorMessage } from "../../lib/api";
import { contentTypeFromUrl } from "../../lib/content-types";
import { EVENT_CATEGORIES, NEWS_CATEGORIES, categoryLabel } from "../../lib/categories";
import { eventWhen, formatDate } from "../../lib/format";
import type { Event, GuideSection, News, Page, Project } from "../../lib/types";
import type { Route } from "./+types/content-list";
import { AdminError } from "../../components/admin/AdminError";

type Item = News | Event | Project | GuideSection | Page;
type Ordered = Project | GuideSection;

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const config = contentTypeFromUrl(request.url);
  const sp = new URL(request.url).searchParams;
  const result = await adminApi.listContent<Item>(config.type, {
    q: sp.get("q") ?? "",
    status: sp.get("status") ?? "",
    category: sp.get("category") ?? "",
  });
  return { config, items: result.items, total: result.total };
}

export default function ContentList({ loaderData }: Route.ComponentProps) {
  const { config, items } = loaderData;
  const [sp] = useSearchParams();
  // Projects and Visitor Guide sections are shown on the site in a manual order
  const isOrdered = config.type === "guide" || config.type === "projects";
  const categories = config.type === "news" ? NEWS_CATEGORIES : config.type === "events" ? EVENT_CATEGORIES : [];
  const filtered = Boolean(sp.get("q") || sp.get("status") || sp.get("category"));

  return (
    <div>
      <PageHeader
        title={config.label}
        actions={
          <Link
            to={`/admin/${config.type}/new`}
            className="rounded-md bg-maroon-700 px-4 py-2 text-sm font-medium text-white hover:bg-maroon-800"
          >
            + New {config.singular}
          </Link>
        }
      />

      {!isOrdered && (
        <Form method="get" className="mb-4 flex flex-wrap gap-2">
          <Input name="q" type="search" placeholder="Search titles…" defaultValue={sp.get("q") ?? ""} className="max-w-xs" />
          <Select name="status" defaultValue={sp.get("status") ?? ""} className="max-w-[10rem]">
            <option value="">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </Select>
          {categories.length > 0 && (
            <Select name="category" defaultValue={sp.get("category") ?? ""} className="max-w-[12rem]">
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
          <Button type="submit">Filter</Button>
        </Form>
      )}

      {items.length === 0 ? (
        <EmptyState>
          {filtered ? "Nothing matches your search." : `No ${config.label.toLowerCase()} yet.`}
        </EmptyState>
      ) : isOrdered ? (
        <ManualOrder type={config.type as "guide" | "projects"} items={items as Ordered[]} />
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                {categories.length > 0 && <th className="px-4 py-3 font-medium">Category</th>}
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">{config.type === "events" ? "Starts" : config.type === "news" ? "Published" : "Updated"}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <Link to={`/admin/${config.type}/${item.id}`} className="flex items-center gap-3 font-medium text-maroon-900 hover:underline">
                      {item.cover_image ? (
                        <img src={item.cover_image.urls.sm} alt="" className="h-10 w-14 flex-none rounded object-cover" />
                      ) : (
                        <span className="h-10 w-14 flex-none rounded bg-stone-100" />
                      )}
                      <span>
                        {"is_featured" in item && item.is_featured && (
                          <span className="mr-1.5 rounded bg-saffron-400/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-maroon-900">
                            Featured
                          </span>
                        )}
                        {item.title}
                        {item.title_bo && <span lang="bo" className="block text-xs font-normal text-stone-500">{item.title_bo}</span>}
                      </span>
                    </Link>
                  </td>
                  {categories.length > 0 && (
                    <td className="px-4 py-3 text-stone-600">
                      {("category" in item && categoryLabel(item.category)) || "—"}
                    </td>
                  )}
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-600">
                    {"start_at" in item
                      ? eventWhen(item).main
                      : "published_at" in item
                        ? formatDate(item.published_at) || "—"
                        : formatDate(item.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Projects and Visitor Guide sections are shown in this order on the site; move them up and down. */
function ManualOrder({ type, items }: { type: "guide" | "projects"; items: Ordered[] }) {
  const [order, setOrder] = useState(items);
  const [error, setError] = useState("");
  const revalidator = useRevalidator();

  async function move(index: number, delta: number) {
    const next = [...order];
    const [moved] = next.splice(index, 1);
    next.splice(index + delta, 0, moved);
    setOrder(next);
    try {
      await adminApi.reorder(type, next.map((s) => s.id));
      setError("");
      revalidator.revalidate();
    } catch (e) {
      setError(errorMessage(e));
      setOrder(order);
    }
  }

  return (
    <div className="space-y-3">
      <Alert>{error}</Alert>
      <p className="text-sm text-stone-500">
        {type === "projects"
          ? "Projects appear on the Projects and Home pages in this order."
          : "Sections appear on the Visitor Guide page in this order."}
      </p>
      <ol className="divide-y divide-stone-100 rounded-xl bg-white shadow-sm">
        {order.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 px-4 py-3">
            <span className="w-6 text-right text-sm tabular-nums text-stone-400">{i + 1}</span>
            <Link to={`/admin/${type}/${s.id}`} className="flex-1 font-medium text-maroon-900 hover:underline">
              {"is_featured" in s && s.is_featured && (
                <span className="mr-1.5 rounded bg-saffron-400/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-maroon-900">
                  Current appeal
                </span>
              )}
              {s.title}
            </Link>
            <StatusBadge status={s.status} />
            <Button size="sm" variant="ghost" aria-label={`Move ${s.title} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
            <Button size="sm" variant="ghost" aria-label={`Move ${s.title} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}>↓</Button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ErrorBoundary() {
  return <AdminError />;
}
