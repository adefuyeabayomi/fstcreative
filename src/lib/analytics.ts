"use client";

/**
 * Lightweight funnel analytics. Sends only event names and non-personal
 * properties. A future provider can listen for the `fst:analytics` window event
 * or consume `window.dataLayer` without changing call sites.
 */
export type FunnelEvent =
  | "pricing_viewed"
  | "service_category_viewed"
  | "package_added_to_brief"
  | "package_removed_from_brief"
  | "package_changed"
  | "selection_reviewed"
  | "project_brief_started"
  | "project_brief_submitted"
  | "login_requested_from_brief";

export function trackEvent(
  event: FunnelEvent,
  properties: Record<string, string | number | boolean | null | undefined> = {},
): void {
  if (typeof window === "undefined") return;
  const payload = { event, properties, timestamp: Date.now() };
  try {
    window.dispatchEvent(new CustomEvent("fst:analytics", { detail: payload }));
    const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) dataLayer.push({ event, ...properties });
  } catch {
    // Analytics must never break the user flow.
  }
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[analytics]", event, properties);
  }
}
