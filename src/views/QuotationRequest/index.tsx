"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDash } from "../../contexts/DashContext";
import { useHash } from "@/hooks/useHash";
import { useSelection } from "@/contexts/SelectionContext";
import { Checkbox } from "@/components/ui/Checkbox";
import { widthControlClass } from "@/styles/widthControl";
import { ProjectBriefForm } from "@/components/Pricing/ProjectBriefForm";

const groups = {
  "#product-development": {
    title: "Digital product design and development",
    options: [
      "Web Development",
      "Mobile App Development",
      "UI/UX Design",
      "Product Management",
    ],
  },
  "#content-creation": {
    title: "Digital content creation and social media management",
    options: ["Copywriting", "Social Media Management", "Blog Management"],
  },
  "#animations": {
    title: "Animation and story illustration",
    options: ["2D Animations", "Story Illustrations", "Product Ads Video & Animations"],
  },
} as const;

type GroupKey = keyof typeof groups;

export default function QuotationRequest(): React.JSX.Element {
  const { updateDashStatus } = useDash();
  const hash = useHash();
  const searchParams = useSearchParams();
  const selection = useSelection();
  const [selected, setSelected] = useState<string[]>([]);

  const serviceParam = searchParams.get("service") || "";
  const group = (hash in groups ? groups[hash as GroupKey] : null) as
    | (typeof groups)[GroupKey]
    | null;

  useEffect(() => {
    updateDashStatus(false);
    window.scrollTo(0, 0);
  }, [updateDashStatus]);

  function toggle(value: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
    if (checked) {
      trackAddCustom(value);
    } else {
      trackRemoveCustom(value);
    }
  }

  function trackAddCustom(value: string) {
    if (!selection.customItems.some((item) => item.description === value)) {
      selection.addCustomItem(value);
    }
  }

  function trackRemoveCustom(value: string) {
    const match = selection.customItems.find((item) => item.description === value);
    if (match) selection.removeCustomItem(match.id);
  }

  const hasSelection = selection.totalCount > 0;

  return (
    <main className="bg-white pb-24">
      <div className={widthControlClass}>
        <div className="mx-auto max-w-4xl pt-14">
          <div className="rounded-container border border-slate-200 bg-surface-canvas p-8 text-center shadow-card">
            <span className="inline-flex h-7 items-center rounded-full bg-royal/5 px-3 text-[12px] font-medium text-royal">
              Project brief
            </span>
            <h1 className="mt-4 font-quicksand text-[30px] font-semibold tracking-[-0.02em] text-royal-ink sm:text-[38px]">
              Tell us what you need
            </h1>
            {group && <p className="mt-2 text-sm font-medium text-royal">{group.title}</p>}
            {serviceParam && (
              <p className="mt-2 text-sm font-medium text-royal">
                Asking about: {serviceParam}
              </p>
            )}
            <p className="mx-auto mt-2 max-w-xl text-[15px] leading-7 text-slate-600">
              Build a brief from packages on the{" "}
              <Link href="/pricing" className="font-semibold text-royal underline">
                pricing page
              </Link>
              , or list the services you need below. Submitting a brief is free and does not
              require an account.
            </p>
            {hasSelection && (
              <p className="mt-3 text-[13px] text-ink-muted">
                Your brief currently has {selection.packageCount} package
                {selection.packageCount === 1 ? "" : "s"}
                {selection.customItems.length > 0
                  ? ` and ${selection.customItems.length} custom service${selection.customItems.length === 1 ? "" : "s"}`
                  : ""}
                .{" "}
                <Link href="/pricing/selection" className="font-semibold text-royal underline">
                  Review selection
                </Link>
              </p>
            )}
          </div>

          {group && (
            <section className="mt-6 rounded-container border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-sm font-semibold text-royal-ink">
                Pick the services you need
              </h2>
              <p className="mt-1 text-[13px] text-ink-muted">
                These are added to your brief as custom services. You can refine them with us
                later.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {group.options.map((option) => (
                  <Checkbox
                    key={option}
                    value={option}
                    checked={
                      selected.includes(option) ||
                      selection.customItems.some((item) => item.description === option)
                    }
                    onCheckedChange={toggle}
                    className="rounded-lg border border-slate-100 px-3 py-2.5 hover:bg-slate-50"
                  >
                    {option}
                  </Checkbox>
                ))}
              </div>
            </section>
          )}

          <div className="mt-6">
            <ProjectBriefForm
              source="QUOTATION"
              title="Submit your project brief"
              description="Tell us how to reach you and what you want to achieve. We will confirm scope, timing and final pricing before work begins."
            />
          </div>
        </div>
      </div>
    </main>
  );
}
