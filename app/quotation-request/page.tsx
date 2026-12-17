import { Suspense } from "react";
import Page from "@/views/QuotationRequest";

export const metadata = {
  title: "Request a Quotation",
};

export const dynamic = "force-dynamic";

export default function Route() {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
