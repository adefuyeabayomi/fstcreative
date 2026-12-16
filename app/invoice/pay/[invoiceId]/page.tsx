import { Suspense } from "react";
import type { Metadata } from "next";
import InvoicePayPage from "@/views/InvoicePay";

export const metadata: Metadata = {
  title: "Pay invoice",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function Route() {
  return (
    <Suspense fallback={null}>
      <InvoicePayPage />
    </Suspense>
  );
}
