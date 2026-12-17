"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck, faPlus } from "@fortawesome/free-solid-svg-icons";
import { useDash } from "@/contexts/DashContext";
import { useSelection, type SelectedPackage } from "@/contexts/SelectionContext";
import { trackEvent } from "@/lib/analytics";
import { formatMoneyShort, packageTypeLabel } from "@/lib/pricing";
import { getServices, type ApiService } from "@/lib/services";
import { widthControlClass } from "@/styles/widthControl";
import { Button } from "@/components/ui/Button";
import { ProjectBriefForm } from "@/components/Pricing/ProjectBriefForm";

type CatalogService = {
  id: string;
  title: string;
  plans: Array<{
    planId: string | null;
    packageType: "regular" | "standard" | "premium";
    label: string;
    subgroup: string;
    priceNGN?: number;
    priceDollar?: number;
    packageDeal: string[];
  }>;
};

const toCatalog = (services: ApiService[]): CatalogService[] =>
  services.map((service) => ({
    id: service.id,
    title: service.title,
    plans: service.plans.map((plan) => ({
      planId: plan.id ?? null,
      packageType: plan.packageType,
      label: plan.label,
      subgroup: plan.subgroup,
      priceNGN: plan.priceNGN ?? undefined,
      priceDollar: plan.priceDollar ?? undefined,
      packageDeal: plan.packageDeal,
    })),
  }));

export default function PricingSelectionView(): React.JSX.Element {
  const router = useRouter();
  const { updateDashStatus } = useDash();
  const selection = useSelection();
  const [catalog, setCatalog] = useState<CatalogService[]>([]);
  const [openBenefits, setOpenBenefits] = useState<string | null>(null);
  const [changingService, setChangingService] = useState<string | null>(null);
  const [customDraft, setCustomDraft] = useState("");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    updateDashStatus(false);
    window.scrollTo(0, 0);
    trackEvent("selection_reviewed", { packages: selection.packageCount });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    getServices()
      .then((items) => setCatalog(toCatalog(items)))
      .catch(() => undefined);
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, SelectedPackage[]>();
    for (const item of selection.items) {
      const group = map.get(item.serviceId);
      if (group) group.push(item);
      else map.set(item.serviceId, [item]);
    }
    return Array.from(map.entries());
  }, [selection.items]);

  const estimateText = selection.hasKnownEstimate
    ? formatMoneyShort(selection.estimatedTotalNGN ?? 0)
    : "Final scope confirmed after discovery";

  function changePackage(serviceId: string, pkg: SelectedPackage) {
    selection.addPackage(pkg, "replace");
    setChangingService(null);
  }

  function addCustom() {
    if (!customDraft.trim()) return;
    selection.addCustomItem(customDraft);
    setCustomDraft("");
  }

  if (showForm) {
    return (
      <main className="relative overflow-hidden bg-white pb-24 font-sans text-ink">
        <div className={widthControlClass}>
          <div className="mx-auto max-w-4xl pt-10">
            <ProjectBriefForm
              source="PRICING"
              onBack={() => setShowForm(false)}
              title="Continue with this brief"
              description="Tell us how to reach you and what you want to achieve. You do not need an account to submit."
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative overflow-hidden bg-white pb-28 font-sans text-ink">
      <div className={widthControlClass}>
        <div className="mx-auto max-w-4xl pt-12">
          <Link
            href="/pricing"
            className="text-[13px] font-medium text-royal no-underline hover:underline"
          >
            ← Continue browsing
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex h-7 items-center rounded-full bg-royal/5 px-3 text-[12px] font-medium text-royal">
                Service selection
              </span>
              <h1 className="mt-3 font-quicksand text-[30px] font-semibold tracking-[-0.02em] text-royal-ink sm:text-[38px]">
                Your project brief
              </h1>
              <p className="mt-2 max-w-2xl text-[14px] leading-6 text-ink-muted">
                Review your packages and services. This is a brief, not an invoice — we confirm
                scope, timing and final pricing with you before work begins.
              </p>
            </div>
            <div className="rounded-card border border-black/[0.06] bg-surface-canvas px-4 py-3 text-right">
              <p className="text-[11px] uppercase tracking-wide text-ink-subdued">Estimated total</p>
              <p className="mt-0.5 text-[16px] font-semibold text-royal-ink">{estimateText}</p>
            </div>
          </div>

          {selection.totalCount === 0 ? (
            <div className="mt-8 rounded-container border border-black/[0.06] bg-surface-canvas p-8 text-center">
              <h2 className="font-quicksand text-[20px] font-semibold text-royal-ink">
                Your brief is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[14px] leading-6 text-ink-muted">
                Add one or more packages across our services, or add a custom service to get
                started.
              </p>
              <div className="mt-5">
                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-royal px-5 text-sm font-semibold text-white no-underline shadow-card transition-colors hover:bg-royal-dark"
                >
                  Browse services
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              {grouped.map(([serviceId, items]) => {
                const serviceTitle = items[0]?.serviceTitle ?? "Service";
                const slug = items[0]?.serviceSlug ?? "";
                const catalogService = catalog.find((service) => service.id === serviceId);
                const isChanging = changingService === serviceId;
                return (
                  <section
                    key={serviceId}
                    className="rounded-container border border-white/70 bg-white p-5 shadow-card"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-quicksand text-[18px] font-semibold text-royal-ink">
                        {serviceTitle}
                      </h2>
                      <div className="flex flex-wrap items-center gap-3 text-[12px]">
                        {items.length < 3 && (
                          <Link
                            href={`/pricing?addAnother=${encodeURIComponent(slug)}#${slug}`}
                            className="inline-flex items-center gap-1 font-medium text-royal no-underline hover:underline"
                          >
                            <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" />
                            Add another package
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 divide-y divide-black/[0.05]">
                      {items.map((item) => {
                        const key = selection.packageKey(item);
                        const benefitsOpen = openBenefits === key;
                        return (
                          <div key={key} className="py-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-[15px] font-semibold text-royal-ink">
                                  {packageTypeLabel(item.packageType)} package
                                </p>
                                <p className="mt-0.5 text-[13px] text-ink-muted">{item.packageLabel}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-3">
                                <span className="text-[14px] font-semibold text-royal-ink">
                                  {typeof item.priceNGN === "number"
                                    ? formatMoneyShort(item.priceNGN)
                                    : "Price confirmed after discovery"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setChangingService(isChanging ? null : serviceId)}
                                  className="text-[12px] font-medium text-royal underline-offset-2 hover:underline"
                                >
                                  Change
                                </button>
                                <button
                                  type="button"
                                  onClick={() => selection.removePackage(key)}
                                  className="text-[12px] font-medium text-ink-muted underline-offset-2 hover:text-royal hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                            {item.packageDeal.length > 0 && (
                              <div className="mt-2">
                                <button
                                  type="button"
                                  onClick={() => setOpenBenefits(benefitsOpen ? null : key)}
                                  className="text-[12px] font-medium text-royal underline-offset-2 hover:underline"
                                >
                                  {benefitsOpen
                                    ? "Hide included items"
                                    : `View included items (${item.packageDeal.length})`}
                                </button>
                                {benefitsOpen && (
                                  <ul className="mt-2 space-y-1.5">
                                    {item.packageDeal.map((benefit, index) => (
                                      <li
                                        key={index}
                                        className="flex items-start gap-2 text-[13px] leading-5 text-ink-muted"
                                      >
                                        <FontAwesomeIcon
                                          icon={faCheck}
                                          className="mt-1 h-3 w-3 shrink-0 text-brand"
                                        />
                                        <span>{benefit}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isChanging && catalogService && (
                      <div className="mt-3 rounded-card border border-royal/15 bg-royal/5 p-3">
                        <p className="text-[12px] font-medium text-royal-ink">
                          Choose a replacement tier for {serviceTitle}. Other services are not changed.
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {catalogService.plans.map((plan) => {
                            const isCurrent = items.some((item) => item.packageType === plan.packageType);
                            return (
                              <button
                                key={plan.packageType}
                                type="button"
                                disabled={isCurrent}
                                onClick={() =>
                                  changePackage(serviceId, {
                                    serviceId: catalogService.id,
                                    serviceSlug: slug,
                                    serviceTitle: catalogService.title,
                                    packageType: plan.packageType,
                                    packageLabel: plan.label,
                                    servicePlanId: plan.planId,
                                    priceNGN: plan.priceNGN ?? null,
                                    priceDollar: plan.priceDollar ?? null,
                                    packageDeal: plan.packageDeal,
                                  })
                                }
                                className={
                                  "rounded-control border px-3 py-1.5 text-[12px] font-medium transition-colors " +
                                  (isCurrent
                                    ? "cursor-default border-black/[0.06] bg-white text-ink-subdued"
                                    : "border-royal/25 bg-white text-royal hover:bg-royal hover:text-white")
                                }
                              >
                                {packageTypeLabel(plan.packageType)}
                                {typeof plan.priceNGN === "number"
                                  ? ` · ${formatMoneyShort(plan.priceNGN)}`
                                  : ""}
                                {isCurrent ? " (current)" : ""}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {isChanging && !catalogService && (
                      <p className="mt-3 text-[12px] text-ink-muted">
                        Open the{" "}
                        <Link href={`/pricing#${slug}`} className="font-medium text-royal underline">
                          pricing page
                        </Link>{" "}
                        to change this package.
                      </p>
                    )}
                  </section>
                );
              })}

              {selection.customItems.length > 0 && (
                <section className="rounded-container border border-white/70 bg-white p-5 shadow-card">
                  <h2 className="font-quicksand text-[18px] font-semibold text-royal-ink">
                    Custom services
                  </h2>
                  <ul className="mt-3 divide-y divide-black/[0.05]">
                    {selection.customItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                        <span className="text-[14px] text-ink">{item.description}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-[13px] text-ink-subdued">
                            Price confirmed after discovery
                          </span>
                          <button
                            type="button"
                            onClick={() => selection.removeCustomItem(item.id)}
                            className="text-[12px] font-medium text-ink-muted underline-offset-2 hover:text-royal hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          <div className="mt-6 rounded-container border border-white/70 bg-white p-5 shadow-card">
            <h2 className="font-quicksand text-[18px] font-semibold text-royal-ink">
              Add a custom service
            </h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              Need something outside the packages? Describe it here and we will include it in the
              brief.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={customDraft}
                onChange={(event) => setCustomDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustom();
                  }
                }}
                placeholder="e.g. Copywriting for 6 landing pages"
                className="h-11 flex-1 rounded-control border border-black/[0.1] bg-white px-3.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
              />
              <Button type="button" variant="royalOutline" onClick={addCustom}>
                Add custom service
              </Button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Button type="button" variant="ghost" onClick={() => router.push("/pricing")}>
              ← Continue browsing
            </Button>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="royal"
                size="lg"
                disabled={selection.totalCount === 0}
                onClick={() => {
                  setShowForm(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Continue with this brief
                <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
