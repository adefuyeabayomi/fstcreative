import { redirect } from "next/navigation";

/** Compatibility redirect for the old "/invoiice/pay/..." spelling. */
export default function LegacyInvoicePayRoute({
  params,
  searchParams,
}: {
  params: { invoiceId: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (typeof value === "string") query.set(key, value);
    else if (Array.isArray(value) && value[0]) query.set(key, value[0]);
  }
  const suffix = query.toString() ? `?${query.toString()}` : "";
  redirect(`/invoice/pay/${encodeURIComponent(params.invoiceId)}${suffix}`);
}
