"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/contexts/AuthContext";
import { useSelection } from "@/contexts/SelectionContext";
import { trackEvent } from "@/lib/analytics";
import { formatMoneyShort, packageTypeLabel } from "@/lib/pricing";
import { submitProjectBrief } from "@/lib/services/briefs/briefs.services";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

type Step = 0 | 1 | 2;

const stepLabels = ["Contact", "Project context", "Confirmation"] as const;

const readErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { status?: number; data?: { error?: string } } }).response;
    if (response?.data?.error) return response.data.error;
    if (response?.status === 401) return "Your session expired. Sign in and return to this brief.";
  }
  if (error instanceof Error) return error.message;
  return "Could not submit the brief. Please try again.";
};

export function ProjectBriefForm({
  source = "PRICING",
  onBack,
  title = "Continue with this brief",
  description = "Tell us how to reach you and what you want to achieve. You do not need an account to submit.",
}: {
  source?: "PRICING" | "QUOTATION" | "DASHBOARD";
  onBack?: () => void;
  title?: string;
  description?: string;
}) {
  const router = useRouter();
  const auth = useAuth();
  const selection = useSelection();

  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [goals, setGoals] = useState("");
  const [projectDetails, setProjectDetails] = useState("");
  const [preferredStartDate, setPreferredStartDate] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState("Email");
  const [customDraft, setCustomDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<"submit" | "save" | null>(null);

  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    trackEvent("project_brief_started", { source });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (prefilled || !auth.isReady || !auth.user) return;
    setPrefilled(true);
    const user = auth.user;
    const fullName = `${user.firstName} ${user.lastName}`.trim();
    if (fullName) setName((current) => current || fullName);
    if (user.email) setEmail((current) => current || user.email);
    if (user.phone) setPhone((current) => current || user.phone || "");
  }, [auth.isReady, auth.user, prefilled]);

  const grouped = useMemo(() => {
    const map = new Map<string, { serviceId: string; serviceTitle: string; items: typeof selection.items }>();
    for (const item of selection.items) {
      const group = map.get(item.serviceId);
      if (group) group.items.push(item);
      else
        map.set(item.serviceId, {
          serviceId: item.serviceId,
          serviceTitle: item.serviceTitle,
          items: [item],
        });
    }
    return Array.from(map.values());
  }, [selection.items]);

  const hasContent = selection.totalCount > 0;
  const estimateText = selection.hasKnownEstimate
    ? formatMoneyShort(selection.estimatedTotalNGN ?? 0)
    : "Final scope confirmed after discovery";

  function next() {
    setError(null);
    if (step === 0) {
      if (!name.trim()) {
        setError("Enter your name.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Enter a valid email address.");
        return;
      }
    }
    setStep((current) => Math.min(2, current + 1) as Step);
  }

  function addCustomService() {
    if (!customDraft.trim()) return;
    const exists = selection.customItems.some(
      (item) => item.description.toLowerCase() === customDraft.trim().toLowerCase(),
    );
    if (!exists) selection.addCustomItem(customDraft);
    setCustomDraft("");
  }

  async function submit(mode: "submit" | "save") {
    setError(null);
    if (!hasContent) {
      setError("Add at least one package or custom service before submitting.");
      return;
    }
    setSubmitting(mode);
    try {
      const brief = await submitProjectBrief({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || null,
        companyName: companyName.trim() || null,
        goals: goals.trim() || null,
        projectDetails: projectDetails.trim() || null,
        preferredStartDate: preferredStartDate.trim() || null,
        budgetRange: budgetRange.trim() || null,
        preferredContactMethod: preferredContactMethod || null,
        items: selection.items.map((item) => ({
          serviceId: item.serviceId,
          serviceSlug: item.serviceSlug,
          serviceTitle: item.serviceTitle,
          packageType: item.packageType,
          packageLabel: item.packageLabel,
          servicePlanId: item.servicePlanId ?? null,
          priceNGN: item.priceNGN ?? null,
          priceDollar: item.priceDollar ?? null,
          packageDeal: item.packageDeal ?? [],
        })),
        customItems: selection.customItems.map((item) => ({ description: item.description })),
        source: mode === "save" ? "DASHBOARD" : source,
      });
      trackEvent("project_brief_submitted", {
        source: mode === "save" ? "DASHBOARD" : source,
        packages: selection.packageCount,
        services: selection.serviceCount,
        customItems: selection.customItems.length,
        knownEstimate: selection.hasKnownEstimate,
      });
      const params = new URLSearchParams({
        reference: brief.reference,
        name: name.trim(),
      });
      if (mode === "save") params.set("saved", "1");
      selection.clearSelection();
      router.push(`/quotation-request/success?${params.toString()}`);
    } catch (submitError) {
      setError(readErrorMessage(submitError));
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <section className="rounded-container border border-white/70 bg-white p-6 shadow-card sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-quicksand text-[24px] font-semibold tracking-[-0.01em] text-royal-ink">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-[14px] leading-6 text-ink-muted">{description}</p>
        </div>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="text-[13px] font-medium text-royal underline-offset-2 hover:underline"
          >
            Back to selection
          </button>
        )}
      </div>

      <ol className="mt-6 flex flex-wrap items-center gap-2">
        {stepLabels.map((label, index) => (
          <li key={label} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => index < step && setStep(index as Step)}
              className={
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors " +
                (index === step
                  ? "border-royal bg-royal text-white"
                  : index < step
                    ? "border-success/30 bg-success/10 text-green-700"
                    : "border-black/[0.08] bg-white text-ink-subdued")
              }
            >
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-[10px]">
                {index < step ? <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" /> : index + 1}
              </span>
              {label}
            </button>
            {index < stepLabels.length - 1 && (
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-ink-subdued" />
            )}
          </li>
        ))}
      </ol>

      {error && (
        <Alert tone="error" className="mt-5">
          <span>{error}</span>
          {auth.isAuthenticated === false && error.toLowerCase().includes("sign in") && (
            <Link href="/login?callbackUrl=/pricing/selection" className="ml-2 font-semibold underline">
              Sign in
            </Link>
          )}
        </Alert>
      )}

      {step === 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={name} onChange={setName} placeholder="Your name" required />
          <Field
            label="Email"
            value={email}
            onChange={setEmail}
            type="email"
            placeholder="you@company.com"
            required
          />
          <Field
            label="Phone / WhatsApp (optional)"
            value={phone}
            onChange={setPhone}
            placeholder="+234..."
          />
          <Field
            label="Company name (optional)"
            value={companyName}
            onChange={setCompanyName}
            placeholder="Company or brand"
          />
          <div className="sm:col-span-2">
            <p className="text-[12px] text-ink-subdued">
              {auth.isAuthenticated
                ? "You are signed in. You can submit the brief directly or save it to your dashboard."
                : "You do not need to sign in to submit. An account is only needed if you want to save the brief to your dashboard."}
            </p>
            {!auth.isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  trackEvent("login_requested_from_brief");
                  router.push("/login?callbackUrl=/pricing/selection");
                }}
                className="mt-1 text-[12px] font-medium text-royal underline-offset-2 hover:underline"
              >
                Sign in to save to your dashboard
              </button>
            )}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6 space-y-4">
          <Textarea
            label="What are you trying to achieve?"
            value={goals}
            onChange={setGoals}
            placeholder="e.g. Launch a new brand and a website that brings in leads."
            rows={3}
          />
          <Textarea
            label="What should we know about the project?"
            value={projectDetails}
            onChange={setProjectDetails}
            placeholder="Share links, references, constraints or existing work."
            rows={4}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Preferred start date or timeframe"
              value={preferredStartDate}
              onChange={setPreferredStartDate}
              placeholder="e.g. Within 4 weeks / January 2027"
            />
            <Field
              label="Budget range (optional)"
              value={budgetRange}
              onChange={setBudgetRange}
              placeholder="e.g. ₦500,000 – ₦1,000,000"
            />
            <div>
              <label htmlFor="brief-contact-method" className="mb-1.5 block text-[13px] font-medium text-ink-muted">
                Preferred contact method
              </label>
              <select
                id="brief-contact-method"
                value={preferredContactMethod}
                onChange={(event) => setPreferredContactMethod(event.target.value)}
                className="h-11 w-full rounded-control border border-black/[0.1] bg-white px-3.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
              >
                <option value="Email">Email</option>
                <option value="Phone">Phone</option>
                <option value="WhatsApp">WhatsApp</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 space-y-5">
          {!hasContent ? (
            <Alert tone="info">
              Your brief is empty. Add packages from the{" "}
              <Link href="/pricing" className="font-semibold underline">
                pricing page
              </Link>{" "}
              or add a custom service below.
            </Alert>
          ) : (
            <div className="space-y-4">
              {grouped.map((group) => (
                <div key={group.serviceId} className="rounded-card border border-black/[0.06] p-4">
                  <p className="text-[13px] font-semibold text-royal-ink">{group.serviceTitle}</p>
                  <ul className="mt-2 space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={`${item.serviceId}::${item.packageType}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-[13px]"
                      >
                        <span className="text-ink">
                          {packageTypeLabel(item.packageType)} package
                          {item.packageLabel ? ` · ${item.packageLabel}` : ""}
                        </span>
                        <span className="font-medium text-royal-ink">
                          {typeof item.priceNGN === "number"
                            ? formatMoneyShort(item.priceNGN)
                            : "Price confirmed after discovery"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {selection.customItems.length > 0 && (
                <div className="rounded-card border border-black/[0.06] p-4">
                  <p className="text-[13px] font-semibold text-royal-ink">Custom services</p>
                  <ul className="mt-2 space-y-2">
                    {selection.customItems.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 text-[13px] text-ink">
                        <span>{item.description}</span>
                        <button
                          type="button"
                          onClick={() => selection.removeCustomItem(item.id)}
                          className="text-[12px] font-medium text-ink-muted underline-offset-2 hover:text-royal hover:underline"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div>
            <label htmlFor="brief-custom-service" className="mb-1.5 block text-[13px] font-medium text-ink-muted">
              Add a custom service
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="brief-custom-service"
                value={customDraft}
                onChange={(event) => setCustomDraft(event.target.value)}
                placeholder="e.g. Copywriting for 6 landing pages"
                className="h-11 flex-1 rounded-control border border-black/[0.1] bg-white px-3.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10"
              />
              <Button type="button" variant="royalOutline" onClick={addCustomService}>
                Add custom service
              </Button>
            </div>
          </div>

          <div className="rounded-card bg-surface-canvas p-4 text-[13px] text-ink-muted">
            <p>
              <span className="font-semibold text-royal-ink">Estimated total: </span>
              {estimateText}
            </p>
            <p className="mt-2">
              This is a project brief, not a final invoice. We&apos;ll confirm scope, timing, and
              final pricing with you before work begins.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-5">
        <Button
          type="button"
          variant="ghost"
          onClick={() => (step === 0 ? onBack?.() : setStep((current) => (current - 1) as Step))}
          disabled={step === 0 && !onBack}
        >
          {step === 0 ? "Back" : "Previous step"}
        </Button>
        {step < 2 ? (
          <Button type="button" variant="royal" onClick={next}>
            Continue
            <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {auth.isAuthenticated && (
              <Button
                type="button"
                variant="royalOutline"
                loading={submitting === "save"}
                disabled={submitting !== null || !hasContent}
                onClick={() => void submit("save")}
              >
                Save to my dashboard
              </Button>
            )}
            <Button
              type="button"
              variant="royal"
              loading={submitting === "submit"}
              disabled={submitting !== null || !hasContent}
              onClick={() => void submit("submit")}
            >
              Submit project brief
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
