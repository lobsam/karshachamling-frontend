// React Router (ssr:false) requires every route with a build-time `loader` to have at least
// one pre-rendered path. When a section has no items yet (e.g. no events), we pre-render
// this placeholder slug instead; it renders a "not found" message and is never linked.
// Not "_": with v8_trailingSlashAwareDataRequests, `/events/_.data` means "data for /events/",
// so the placeholder page would get the list route's data and the build fails.
export const PLACEHOLDER_SLUG = "_placeholder";
