"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faStar } from "@fortawesome/free-solid-svg-icons";
import { Button } from "../ui/Button";
import { capitalizeString } from "../../utils/utilityFn";
import { cn } from "@/lib/cn";

export interface PCardPropType {
  serviceSubgroup: string;
  serviceGroup?: string;
  priceNGN?: number;
  priceDollar?: number;
  label: string;
  packageDeal: string[];
  packageType: "regular" | "standard" | "premium";
}

export interface PricingCardSelectionState {
  selected: boolean;
  /** Another tier from the same service is already selected. */
  hasOtherTierInService: boolean;
  /** Explicit "add another package" mode allows a second tier from the same service. */
  allowAddAnother: boolean;
  /** False when the card has no stable service/plan identity (for example fallback content). */
  canSelect: boolean;
}

const accents: Record<PCardPropType["packageType"], string> = {
  regular: "bg-sky-50 text-sky-600",
  standard: "bg-emerald-50 text-emerald-600",
  premium: "bg-amber-50 text-amber-600",
};

const PricingCard: React.FC<
  PCardPropType & {
    selectionState: PricingCardSelectionState;
    onSelect: () => void;
    onRemove?: () => void;
  }
> = ({
  serviceSubgroup,
  serviceGroup,
  priceNGN,
  priceDollar,
  label,
  packageDeal,
  packageType,
  selectionState,
  onSelect,
  onRemove,
}): React.JSX.Element => {
  const [benefitsOpen, setBenefitsOpen] = useState(false);
  const { selected, hasOtherTierInService, allowAddAnother, canSelect } = selectionState;

  const buttonLabel = !canSelect
    ? "Pricing unavailable"
    : selected
      ? "Added to brief"
      : hasOtherTierInService
        ? allowAddAnother
          ? "Add another package"
          : "Change package"
        : "Add to project brief";

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-container border bg-white p-6 shadow-card transition-all hover:shadow-floating",
        selected ? "border-royal ring-2 ring-royal/15" : "border-white/70",
      )}
    >
      {selected && (
        <span className="absolute right-4 top-4 inline-flex h-6 w-6 items-center justify-center rounded-full bg-royal text-white shadow-card">
          <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
          <span className="sr-only">Selected in your project brief</span>
        </span>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-quicksand text-[20px] font-semibold leading-tight text-royal-ink">
            {capitalizeString(packageType)}
          </h3>
          <p className="mt-0.5 text-[13px] font-medium text-royal">{serviceSubgroup}</p>
          {serviceGroup && <p className="mt-0.5 text-[12px] text-ink-subdued">{serviceGroup}</p>}
        </div>
        {!selected && (
          <span
            className={cn(
              "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium",
              accents[packageType],
            )}
          >
            <FontAwesomeIcon icon={faStar} className="h-2.5 w-2.5" />
            {capitalizeString(packageType)}
          </span>
        )}
      </div>

      <div className="mt-5">
        {typeof priceNGN === "number" ? (
          <>
            <p className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-royal-ink">
              ₦{priceNGN.toLocaleString()}
            </p>
            <p className="mt-1 text-[12px] text-ink-subdued">
              One-time project price{priceDollar ? ` · ≈ $${priceDollar}` : ""}
            </p>
          </>
        ) : (
          <p className="text-[16px] font-semibold leading-snug text-royal-ink">
            Price confirmed after discovery
          </p>
        )}
        <p className="mt-2 text-[13px] text-ink-muted">
          <span className="font-medium text-royal-ink">Best for: </span>
          {label}
        </p>
      </div>

      <ul
        className={cn(
          "mt-5 list-none space-y-2.5 border-t border-black/[0.06] pt-5",
          benefitsOpen ? "block" : "hidden md:block",
        )}
      >
        {packageDeal.map((item, index) => (
          <li key={index} className="flex items-start gap-2.5 text-[13px] leading-5 text-ink-muted">
            <FontAwesomeIcon icon={faCheck} className="mt-1 h-3 w-3 shrink-0 text-brand" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setBenefitsOpen((open) => !open)}
        aria-expanded={benefitsOpen}
        className="mt-4 self-start text-[12px] font-medium text-royal underline-offset-2 hover:underline md:hidden"
      >
        {benefitsOpen ? "Hide included items" : `Show included items (${packageDeal.length})`}
      </button>

      <div className="mt-auto space-y-2 pt-6">
        {selected ? (
          <div className="space-y-2">
            <Link
              href="/pricing/selection"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-control border border-royal/25 bg-royal/5 px-5 text-sm font-semibold text-royal no-underline transition-colors hover:bg-royal/10"
            >
              <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
              Added to brief
            </Link>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="w-full text-center text-[12px] font-medium text-ink-muted underline-offset-2 hover:text-royal hover:underline"
              >
                Remove from brief
              </button>
            )}
          </div>
        ) : (
          <>
            <Button
              variant="royal"
              fullWidth
              disabled={!canSelect}
              onClick={onSelect}
            >
              {buttonLabel}
            </Button>
            <Link
              href={`/quotation-request?service=${encodeURIComponent(serviceSubgroup)}`}
              className="block text-center text-[12px] font-medium text-ink-muted no-underline transition-colors hover:text-royal"
            >
              Ask about this service
            </Link>
          </>
        )}
      </div>
    </article>
  );
};

export default PricingCard;
