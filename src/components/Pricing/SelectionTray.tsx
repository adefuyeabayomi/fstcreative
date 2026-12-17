"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelection } from "@/contexts/SelectionContext";
import { formatMoneyShort } from "@/lib/pricing";

const HIDDEN_PATHS = ["/pricing/selection", "/quotation-request"];

/** Sticky brief summary shown after the first package is added. */
export function SelectionTray() {
  const pathname = usePathname() ?? "";
  const selection = useSelection();
  const [minimized, setMinimized] = useState(false);

  if (
    !selection.hydrated ||
    selection.totalCount === 0 ||
    HIDDEN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  ) {
    return null;
  }

  const summary = selection.hasKnownEstimate
    ? `From ${formatMoneyShort(selection.estimatedTotalNGN ?? 0)}`
    : "Pricing to be confirmed";

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-royal/15 bg-white px-4 text-sm font-semibold text-royal shadow-floating"
        >
          Your project brief · {selection.totalCount}
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
      <div className="pointer-events-auto mx-auto flex max-w-4xl flex-col gap-3 rounded-container border border-royal/15 bg-white/95 p-4 shadow-floating backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-royal-ink">
            Your project brief · {selection.packageCount} package
            {selection.packageCount === 1 ? "" : "s"}
            {selection.customItems.length > 0
              ? ` · ${selection.customItems.length} custom`
              : ""}
          </p>
          <p className="mt-0.5 text-[12px] text-ink-muted">
            {selection.serviceCount} service categor{selection.serviceCount === 1 ? "y" : "ies"} ·{" "}
            {summary}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Minimise project brief tray"
            className="inline-flex h-10 items-center rounded-control px-3 text-[13px] font-medium text-ink-muted transition-colors hover:bg-surface-secondary hover:text-ink"
          >
            Minimise
          </button>
          <Link
            href="/pricing/selection"
            className="inline-flex h-10 items-center justify-center rounded-control bg-royal px-5 text-sm font-semibold text-white no-underline shadow-card transition-colors hover:bg-royal-dark"
          >
            Review selection
          </Link>
        </div>
      </div>
    </div>
  );
}
