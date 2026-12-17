"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { useDash } from "../../contexts/DashContext";
import { widthControlClass } from "@/styles/widthControl";

export default function QuotationRequestSuccess(): React.JSX.Element {
  const { updateDashStatus } = useDash();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const name = searchParams.get("name");
  const saved = searchParams.get("saved") === "1";

  useEffect(() => {
    updateDashStatus(false);
    window.scrollTo(0, 0);
  }, [updateDashStatus]);

  return (
    <main className="bg-white pb-24">
      <div className={widthControlClass}>
        <div className="mx-auto max-w-2xl pt-20 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
            <FontAwesomeIcon icon={faCheck} className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-quicksand text-[30px] font-semibold tracking-[-0.02em] text-royal-ink sm:text-[38px]">
            {saved ? "Saved to your dashboard" : "Your project brief is with our team"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-7 text-ink-muted">
            {name ? `Thank you, ${name}. ` : ""}
            We&apos;ll review your selection and contact you to confirm scope and next steps.
          </p>
          {reference && (
            <p className="mt-4 inline-flex rounded-full border border-black/[0.06] bg-surface-canvas px-4 py-1.5 text-[13px] font-medium text-royal-ink">
              Reference: {reference}
            </p>
          )}
          <p className="mx-auto mt-4 max-w-lg text-[13px] leading-6 text-ink-subdued">
            This is a project brief, not a final invoice. We confirm timing and final pricing with
            you before work begins.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center justify-center rounded-control border border-royal/20 bg-white px-5 text-sm font-semibold text-royal no-underline shadow-card transition-colors hover:border-royal/40"
            >
              Continue browsing
            </Link>
            <Link
              href={saved ? "/dashboard" : "/"}
              className="inline-flex h-11 items-center justify-center rounded-control bg-royal px-5 text-sm font-semibold text-white no-underline shadow-card transition-colors hover:bg-royal-dark"
            >
              {saved ? "Go to my dashboard" : "Back to home"}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
