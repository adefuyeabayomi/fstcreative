"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useHash } from "@/hooks/useHash";
import { widthControlClass } from "@/styles/widthControl";
import { cn } from "@/lib/cn";
import { useDash } from "../../contexts/DashContext";
import { useSelection, type SelectedPackage } from "@/contexts/SelectionContext";
import { trackEvent } from "@/lib/analytics";
import {
  brandingAndIdentityDesign,
  creativeGraphicsDesign,
  uiUxDesign,
  webDevelopment,
} from "./fstprices";
import PricingCard from "../../components/Cards/PricingCard";
import { getServices, type ApiService } from "@/lib/services";
import type { PCardPropType } from "../../components/Cards/PricingCard";

const categories = {
  branding: "Branding & Identity Design",
  creativeGraphicsDesign: "Creative Graphic Design",
  uiUxDesign: "UI/UX Design",
  webDevelopment: "Web Development",
} as const;

type CatKeys = keyof typeof categories;

type PricingPlan = PCardPropType & { planId: string | null };

type PricingService = {
  /** Null for fallback content, which has no stable catalog identity. */
  id: string | null;
  slug: string;
  title: string;
  plans: PricingPlan[];
};

const fallbackServices: PricingService[] = [
  { id: null, slug: "branding", title: categories.branding, plans: [brandingAndIdentityDesign.regular, brandingAndIdentityDesign.standard, brandingAndIdentityDesign.premium].map((p) => ({ ...p, planId: null })) },
  { id: null, slug: "creativeGraphicsDesign", title: categories.creativeGraphicsDesign, plans: [creativeGraphicsDesign.regular, creativeGraphicsDesign.standard, creativeGraphicsDesign.premium].map((p) => ({ ...p, planId: null })) },
  { id: null, slug: "uiUxDesign", title: categories.uiUxDesign, plans: [uiUxDesign.regular, uiUxDesign.standard, uiUxDesign.premium].map((p) => ({ ...p, planId: null })) },
  { id: null, slug: "webDevelopment", title: categories.webDevelopment, plans: [webDevelopment.regular, webDevelopment.standard, webDevelopment.premium].map((p) => ({ ...p, planId: null })) },
];

const Pricing = (): React.JSX.Element => {
  const searchParams = useSearchParams() ?? new URLSearchParams();
  const { updateDashStatus } = useDash();
  const hash = useHash();
  const selection = useSelection();

  const page = hash.slice(1);
  const addAnotherSlug = searchParams.get("addAnother") || "";

  const [serviceList, setServiceList] = useState<PricingService[]>(fallbackServices);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [activeCatCode, setActiveCatCode] = useState<string>(
    (page as CatKeys) || "branding",
  );

  useEffect(() => {
    trackEvent("pricing_viewed");
  }, []);

  useEffect(() => {
    getServices()
      .then((items: ApiService[]) => {
        const priced = items
          .filter((item) => item.plans.length)
          .map((item) => ({
            id: item.id,
            slug: item.slug,
            title: item.title,
            plans: item.plans.map((plan) => ({
              serviceSubgroup: plan.subgroup,
              serviceGroup: plan.serviceGroup || undefined,
              priceNGN: plan.priceNGN || undefined,
              priceDollar: plan.priceDollar || undefined,
              label: plan.label,
              packageDeal: plan.packageDeal,
              packageType: plan.packageType,
              planId: plan.id ?? null,
            })),
          }));
        if (priced.length) {
          setServiceList(priced);
          setCatalogLoaded(true);
        }
      })
      .catch(() => undefined);
  }, []);

  // Keep the active category in sync with the URL hash, e.g.
  // /pricing#webDevelopment.
  useEffect(() => {
    if (page && serviceList.some((item) => item.slug === page)) {
      setActiveCatCode(page);
    }
  }, [page, serviceList]);

  useEffect(() => {
    updateDashStatus(false);
    window.scrollTo(0, 0);
  }, [updateDashStatus]);

  const activeService = serviceList.find((item) => item.slug === activeCatCode) || serviceList[0];

  useEffect(() => {
    if (activeService) {
      trackEvent("service_category_viewed", { service: activeService.slug });
    }
  }, [activeService]);

  const activeServiceSelected = useMemo(
    () => (activeService.id ? selection.selectedForService(activeService.id) : []),
    [activeService, selection],
  );

  const allowAddAnother = Boolean(addAnotherSlug && addAnotherSlug === activeService.slug);

  function handleSelect(plan: PricingPlan) {
    if (!activeService.id) return;
    const pkg: SelectedPackage = {
      serviceId: activeService.id,
      serviceSlug: activeService.slug,
      serviceTitle: activeService.title,
      packageType: plan.packageType,
      packageLabel: plan.label,
      servicePlanId: plan.planId,
      priceNGN: plan.priceNGN ?? null,
      priceDollar: plan.priceDollar ?? null,
      packageDeal: plan.packageDeal,
    };
    selection.addPackage(pkg, allowAddAnother ? "add" : "replace");
  }

  return (
    <main className="relative overflow-hidden bg-white pb-28 font-sans text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-royal/5 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-24 h-72 w-72 rounded-full bg-brand/5 blur-3xl"
      />

      <div className={cn(widthControlClass, "relative")}>
        <div className="pt-14 text-center">
          <span className="inline-flex h-7 items-center rounded-full bg-royal/5 px-3 text-[12px] font-medium text-royal">
            Pricing
          </span>
          <h1 className="mx-auto mt-4 max-w-3xl font-quicksand text-[32px] font-semibold leading-tight tracking-[-0.02em] text-royal-ink sm:text-[42px]">
            Build the right combination of services
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-7 text-ink-muted">
            Choose one or more packages across our services. We&apos;ll combine your selections
            into one project brief and help refine the scope.
          </p>
        </div>

        {/* Category selector */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Service categories"
            className="flex w-full max-w-3xl gap-1 overflow-x-auto rounded-full border border-black/[0.06] bg-white p-1.5 shadow-card [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {serviceList.map((service) => {
              const active = activeCatCode === service.slug;
              const count = service.id ? selection.selectedForService(service.id).length : 0;
              return (
                <button
                  key={service.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCatCode(service.slug)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors sm:text-sm",
                    active
                      ? "bg-royal text-white shadow-card"
                      : "text-ink-muted hover:bg-surface-secondary hover:text-royal-ink",
                  )}
                >
                  {service.title}
                  {count > 0 && (
                    <span
                      className={cn(
                        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold",
                        active ? "bg-white/20 text-white" : "bg-royal/10 text-royal",
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 text-center">
          <h2 className="font-quicksand text-[20px] font-semibold tracking-[-0.01em] text-royal-ink">
            Choose a package for{" "}
            <span className="text-royal">{activeService.title}</span>
          </h2>
          <p className="mt-1 text-[13px] text-ink-subdued">
            One-time project pricing. Every package includes a discovery session. You can combine
            packages from other categories.
          </p>
        </div>

        {activeServiceSelected.length > 0 && (
          <div className="mx-auto mt-4 max-w-2xl rounded-control border border-royal/15 bg-royal/5 px-4 py-3 text-center text-[13px] text-royal-ink">
            {allowAddAnother ? (
              <>
                You are adding another package from {activeService.title}. Your existing selection
                stays in the brief.{" "}
                <Link href={`/pricing#${activeService.slug}`} className="font-semibold underline">
                  Choose replacement instead
                </Link>
              </>
            ) : (
              <>
                You selected{" "}
                <span className="font-semibold capitalize">{activeServiceSelected[0].packageType}</span>{" "}
                for this service. Choosing another tier replaces it.{" "}
                <Link
                  href={`/pricing?addAnother=${encodeURIComponent(activeService.slug)}#${activeService.slug}`}
                  className="font-semibold underline"
                >
                  Add another package
                </Link>
              </>
            )}
          </div>
        )}

        {!catalogLoaded && (
          <p className="mx-auto mt-4 max-w-xl text-center text-[12px] text-ink-subdued">
            Showing sample pricing. Package selection is available when the service catalog loads.
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {activeService.plans.map((plan) => {
            const key = activeService.id
              ? `${activeService.id}::${plan.packageType}`
              : null;
            const selected = Boolean(
              activeService.id && selection.isSelected(activeService.id, plan.packageType),
            );
            return (
              <PricingCard
                key={plan.packageType}
                serviceSubgroup={plan.serviceSubgroup}
                serviceGroup={plan.serviceGroup}
                priceNGN={plan.priceNGN}
                priceDollar={plan.priceDollar}
                label={plan.label}
                packageDeal={plan.packageDeal}
                packageType={plan.packageType}
                selectionState={{
                  selected,
                  hasOtherTierInService: activeServiceSelected.length > 0 && !selected,
                  allowAddAnother,
                  canSelect: Boolean(activeService.id),
                }}
                onSelect={() => handleSelect(plan)}
                onRemove={selected && key ? () => selection.removePackage(key) : undefined}
              />
            );
          })}
        </div>

        <div className="mt-10 rounded-container border border-white/70 bg-surface-canvas p-6 text-center shadow-card">
          <p className="text-[14px] leading-6 text-ink-muted">
            Need something outside these packages?{" "}
            <Link
              href="/quotation-request"
              className="font-semibold text-royal no-underline transition-colors hover:text-royal-dark"
            >
              Request a tailored quote
            </Link>{" "}
            or{" "}
            <Link
              href="/pricing/selection"
              className="font-semibold text-royal no-underline transition-colors hover:text-royal-dark"
            >
              review your project brief
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
};

export default Pricing;
