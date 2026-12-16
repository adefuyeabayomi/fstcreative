"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import {
  getPublicInvoice,
  getPublicPaymentStatus,
  initializePublicPayment,
} from "@/lib/services/payments/payments.services";
import type { PublicInvoice } from "@/lib/services/payments/payments.types";

const formatMoney = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
};

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const statusCopy: Record<PublicInvoice["status"], string> = {
  CREATED: "Awaiting payment",
  SENT: "Awaiting payment",
  VIEWED: "Awaiting payment",
  PARTIALLY_PAID: "Partially paid",
  PAID: "Paid",
  OVERDUE: "Overdue",
  CANCELLED: "Cancelled",
};

const errorMessage = (error: unknown): string => {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { error?: string } } }).response;
    if (response?.data?.error) return response.data.error;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
};

type CheckoutState = "idle" | "initializing" | "pending" | "success" | "failed";

export default function InvoicePayPage() {
  const params = useParams<{ invoiceId: string }>();
  const publicToken = params?.invoiceId ?? "";
  const searchParams = useSearchParams();
  const returnedPaymentId = searchParams.get("paymentId");
  const returnedReference = searchParams.get("reference");

  const [invoice, setInvoice] = useState<PublicInvoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [mode, setMode] = useState<"full" | "upfront" | "partial">("full");
  const [partialAmount, setPartialAmount] = useState("");
  const [checkoutState, setCheckoutState] = useState<CheckoutState>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [activePaymentId, setActivePaymentId] = useState<string | null>(returnedPaymentId);
  const pollTimer = useRef<number | null>(null);

  const loadInvoice = useCallback(async () => {
    if (!publicToken) return;
    try {
      const data = await getPublicInvoice(publicToken);
      setInvoice(data);
      setLoadError(null);
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [publicToken]);

  useEffect(() => {
    void loadInvoice();
  }, [loadInvoice]);

  useEffect(() => {
    if (!invoice) return;
    const first = invoice.paymentOptions[0];
    if (first && !invoice.paymentOptions.some((option) => option.mode === mode)) {
      setMode(first.mode);
    }
  }, [invoice, mode]);

  const pollStatus = useCallback(
    async (paymentId: string) => {
      try {
        const result = await getPublicPaymentStatus(paymentId);
        if (result.payment.status === "SUCCESSFUL") {
          setCheckoutState("success");
          setMessage(`Payment of ${formatMoney(result.payment.requestedAmount, result.payment.currency)} confirmed. Thank you!`);
          setActivePaymentId(null);
          await loadInvoice();
        } else if (result.payment.status === "FAILED" || result.payment.status === "REVERSED") {
          setCheckoutState("failed");
          setMessage("The payment was not successful. You can try again.");
          setActivePaymentId(null);
        }
      } catch {
        // Keep polling; transient network errors should not end the wait.
      }
    },
    [loadInvoice],
  );

  useEffect(() => {
    if (!activePaymentId) return;
    if (checkoutState !== "pending") setCheckoutState("pending");
    void pollStatus(activePaymentId);
    pollTimer.current = window.setInterval(() => void pollStatus(activePaymentId), 3000);
    const timeout = window.setTimeout(() => {
      if (pollTimer.current) window.clearInterval(pollTimer.current);
      setMessage("We are still waiting for payment confirmation. Refresh the page in a moment.");
      setCheckoutState("idle");
      setActivePaymentId(null);
    }, 3 * 60 * 1000);
    return () => {
      if (pollTimer.current) window.clearInterval(pollTimer.current);
      window.clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePaymentId]);

  const selectedOption = useMemo(
    () => invoice?.paymentOptions.find((option) => option.mode === mode) ?? null,
    [invoice, mode],
  );

  const payable = Boolean(
    invoice && !["CANCELLED", "PAID"].includes(invoice.status) && invoice.amountDue > 0,
  );

  async function handlePay() {
    if (!invoice || !selectedOption) return;
    let amount: number | undefined;
    if (selectedOption.mode === "partial") {
      const parsed = Number(partialAmount);
      const minimum = selectedOption.minimumAmount ?? 1;
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < minimum) {
        setMessage(`Enter a whole amount of at least ${formatMoney(minimum, invoice.currency)}.`);
        return;
      }
      if (parsed > invoice.amountDue) {
        setMessage(`The amount cannot be more than the balance of ${formatMoney(invoice.amountDue, invoice.currency)}.`);
        return;
      }
      amount = parsed;
    }
    setCheckoutState("initializing");
    setMessage(null);
    try {
      const result = await initializePublicPayment(publicToken, {
        mode: selectedOption.mode,
        ...(amount !== undefined ? { amount } : {}),
      });
      setActivePaymentId(result.paymentId);
      // Open Paystack checkout.
      window.location.href = result.authorizationUrl;
    } catch (error) {
      setCheckoutState("failed");
      setMessage(errorMessage(error));
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-surface-canvas font-sans text-ink">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
      </main>
    );
  }

  if (loadError || !invoice) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center font-sans text-ink">
        <img src="/logofst.svg" alt="Five and Six Technologies" className="mx-auto h-10 w-auto" />
        <h1 className="mt-6 text-2xl font-semibold">Invoice not available</h1>
        <p className="mt-3 text-sm text-ink-muted">
          {loadError || "This payment link is invalid or the invoice no longer exists."}
        </p>
        <p className="mt-6 text-xs text-ink-subdued">
          Need help? Contact{" "}
          <a href="mailto:support@fiveandsixtechnologies.com" className="text-brand underline">
            support@fiveandsixtechnologies.com
          </a>
        </p>
        <Link href="/" className="mt-6 inline-block text-sm font-medium text-brand hover:underline">
          Back to website
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-surface-canvas pb-20 font-sans text-ink">
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/">
            <img src="/logofst.svg" alt="Five and Six Technologies" className="h-9 w-auto" />
          </Link>
          <span className="text-xs text-ink-muted">Secure invoice payment</span>
        </div>

        <div className="mt-6 overflow-hidden rounded-card border border-black/[0.06] bg-white shadow-floating">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0533aa] px-6 py-6 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/70">Invoice</p>
              <h1 className="mt-1 text-2xl font-semibold">{invoice.invoiceNumber}</h1>
              <p className="mt-1 text-sm text-white/80">
                Billed to {invoice.customer.name}
                {invoice.customer.companyName ? ` · ${invoice.customer.companyName}` : ""}
              </p>
            </div>
            <div className="text-right text-sm">
              <p>
                <span className="text-white/70">Issue date: </span>
                {formatDate(invoice.issueDate)}
              </p>
              <p>
                <span className="text-white/70">Due date: </span>
                {formatDate(invoice.dueDate)}
              </p>
              <span className="mt-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                {statusCopy[invoice.status]}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-black/[0.08] text-xs uppercase text-ink-subdued">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Description</th>
                    <th className="py-2 pr-3 font-medium">Qty</th>
                    <th className="py-2 pr-3 font-medium">Unit price</th>
                    <th className="py-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems.map((item) => (
                    <tr key={item.id} className="border-b border-black/[0.04]">
                      <td className="py-3 pr-3 text-ink">{item.description}</td>
                      <td className="py-3 pr-3 text-ink-muted">{item.quantity}</td>
                      <td className="py-3 pr-3 text-ink-muted">
                        {formatMoney(item.unitPrice, invoice.currency)}
                      </td>
                      <td className="py-3 text-right font-medium text-ink">
                        {formatMoney(item.lineTotal, invoice.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-subdued">Subtotal</span>
                <span>{formatMoney(invoice.subtotal, invoice.currency)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-subdued">Discount</span>
                  <span>-{formatMoney(invoice.discount, invoice.currency)}</span>
                </div>
              )}
              {invoice.tax > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-subdued">Tax</span>
                  <span>{formatMoney(invoice.tax, invoice.currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-black/[0.08] pt-2 text-base font-semibold">
                <span>Total</span>
                <span>{formatMoney(invoice.total, invoice.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-subdued">Amount paid</span>
                <span>{formatMoney(invoice.amountPaid, invoice.currency)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <span>Balance due</span>
                <span className="text-brand">{formatMoney(invoice.amountDue, invoice.currency)}</span>
              </div>
            </div>

            {(invoice.paymentTerms || invoice.installmentInstructions) && (
              <div className="mt-6 space-y-3 rounded-card bg-surface-canvas p-4 text-sm text-ink-muted">
                {invoice.paymentTerms && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-subdued">Payment terms</p>
                    <p className="mt-1 whitespace-pre-wrap">{invoice.paymentTerms}</p>
                  </div>
                )}
                {invoice.installmentInstructions && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-subdued">
                      Payment instructions
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{invoice.installmentInstructions}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-card border border-black/[0.06] bg-white p-6 shadow-card">
          <h2 className="text-lg font-semibold text-ink">Pay this invoice</h2>

          {invoice.status === "CANCELLED" && (
            <p className="mt-3 rounded-control bg-red-50 px-4 py-3 text-sm text-red-700">
              This invoice has been cancelled. Contact us if you have questions.
            </p>
          )}
          {invoice.status === "PAID" && (
            <p className="mt-3 rounded-control bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              This invoice is fully paid. Thank you!
            </p>
          )}

          {payable && (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {invoice.paymentOptions.map((option) => (
                  <button
                    key={option.mode}
                    type="button"
                    onClick={() => setMode(option.mode)}
                    className={
                      "rounded-card border p-4 text-left transition-all " +
                      (mode === option.mode
                        ? "border-brand bg-brand-50 shadow-card"
                        : "border-black/[0.08] bg-white hover:border-brand/40")
                    }
                  >
                    <p className="text-sm font-semibold text-ink">
                      {option.mode === "full" && "Pay full balance"}
                      {option.mode === "upfront" && "Pay upfront"}
                      {option.mode === "partial" && "Pay part"}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {option.mode === "full" && formatMoney(option.amount ?? 0, invoice.currency)}
                      {option.mode === "upfront" && formatMoney(option.amount ?? 0, invoice.currency)}
                      {option.mode === "partial" &&
                        `From ${formatMoney(option.minimumAmount ?? 1, invoice.currency)}`}
                    </p>
                  </button>
                ))}
              </div>

              {selectedOption?.mode === "partial" && (
                <div className="mt-4 max-w-xs">
                  <label htmlFor="partial-amount" className="mb-1 block text-xs text-ink-subdued">
                    Amount to pay ({invoice.currency})
                  </label>
                  <input
                    id="partial-amount"
                    type="number"
                    min={selectedOption.minimumAmount ?? 1}
                    max={invoice.amountDue}
                    step={1}
                    value={partialAmount}
                    onChange={(event) => setPartialAmount(event.target.value)}
                    placeholder={`Min ${selectedOption.minimumAmount ?? 1}`}
                    className="h-11 w-full rounded-control border border-black/[0.1] bg-white px-3 text-sm text-ink focus:border-brand focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-ink-subdued">
                    Between {formatMoney(selectedOption.minimumAmount ?? 1, invoice.currency)} and{" "}
                    {formatMoney(invoice.amountDue, invoice.currency)}.
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  loading={checkoutState === "initializing" || checkoutState === "pending"}
                  disabled={!selectedOption || checkoutState === "initializing" || checkoutState === "pending"}
                  onClick={() => void handlePay()}
                >
                  {checkoutState === "initializing" && "Starting Paystack checkout..."}
                  {checkoutState === "pending" && "Waiting for payment confirmation..."}
                  {(checkoutState === "idle" || checkoutState === "success" || checkoutState === "failed") &&
                    `Pay ${formatMoney(
                      selectedOption?.mode === "partial"
                        ? Number(partialAmount) || selectedOption.minimumAmount || 1
                        : (selectedOption?.amount ?? invoice.amountDue),
                      invoice.currency,
                    )}`}
                </Button>
                <p className="text-xs text-ink-subdued">Payments are processed securely by Paystack.</p>
              </div>
            </>
          )}

          {message && (
            <div
              className={
                "mt-4 rounded-control px-4 py-3 text-sm " +
                (checkoutState === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : checkoutState === "failed"
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-800")
              }
            >
              {message}
            </div>
          )}

          {returnedReference && !activePaymentId && checkoutState === "idle" && !message && payable && (
            <p className="mt-4 text-xs text-ink-subdued">
              Payment reference: {returnedReference}. If you completed payment, refresh this page in a moment.
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-subdued">
          <p>
            Need help? Contact{" "}
            <a href="mailto:support@fiveandsixtechnologies.com" className="text-brand underline">
              support@fiveandsixtechnologies.com
            </a>
          </p>
          {invoice.pdfUrl && (
            <a
              href={invoice.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand hover:underline"
            >
              Download PDF invoice
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
