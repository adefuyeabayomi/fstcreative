"use client";

import { useSelection } from "@/contexts/SelectionContext";
import { useMemo, useState } from "react";

export interface PricingServiceOption {
  id: string | null;
  slug: string;
  title: string;
}

interface PricingServiceSelectorProps {
  services: PricingServiceOption[];
  value: string;
  onChange: (slug: string) => void;
}

export function PricingServiceSelector({
  services,
  value,
  onChange,
}: PricingServiceSelectorProps) {
  const selection = useSelection();
  const [showAll, setShowAll] = useState(false);
  const maxVisibleServices = 4;

  const visibleServices = useMemo(() => {
    if (showAll || services.length <= maxVisibleServices) return services;

    const initial = services.slice(0, maxVisibleServices);
    const activeService = services.find((service) => service.slug === value);
    if (activeService && !initial.some((service) => service.slug === value)) {
      return [...initial.slice(0, -1), activeService];
    }
    return initial;
  }, [services, showAll, value]);

  return (
    <div className="mt-8 w-full rounded-container border border-black/[0.06] bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] sm:p-5">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-royal-ink">Browse services</p>
        <p className="text-[13px] leading-5 text-ink-muted">
          Select a service to compare its packages. Your project brief is saved
          as you browse.
        </p>
      </div>

      <div
        className="mt-4 flex w-full flex-wrap gap-2"
        role="group"
        aria-label="Service categories"
      >
        {visibleServices.map((service) => {
          const active = value === service.slug;
          const count = service.id
            ? selection.selectedForService(service.id).length
            : 0;

          return (
            <button
              key={service.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(service.slug)}
              className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-left text-sm font-medium transition-all focus:outline-none focus:ring-4 focus:ring-royal/10 ${
                active
                  ? "border-royal bg-royal text-white shadow-card"
                  : "border-black/[0.08] bg-white text-ink-muted hover:border-royal/30 hover:bg-royal/[0.04] hover:text-royal-ink"
              }`}
            >
              <span>{service.title}</span>
              {count > 0 && (
                <span
                  className={`inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                    active ? "bg-white/20 text-white" : "bg-royal/10 text-royal"
                  }`}
                  aria-label={`${count} package${count === 1 ? "" : "s"} selected`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {services.length > maxVisibleServices && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((current) => !current)}
          className="mt-3 text-sm font-semibold text-royal underline decoration-royal/30 underline-offset-4 transition-colors hover:text-royal-dark focus:outline-none focus:ring-4 focus:ring-royal/10"
        >
          {showAll ? "See fewer services" : "See more services"}
        </button>
      )}

      <p className="mt-3 text-xs text-ink-subdued" aria-live="polite">
        {selection.totalCount > 0
          ? `${selection.totalCount} item${selection.totalCount === 1 ? "" : "s"} in your project brief across ${selection.serviceCount} service${selection.serviceCount === 1 ? "" : "s"}.`
          : "No packages added yet. Add packages from one or more services to build your brief."}
      </p>
    </div>
  );
}
