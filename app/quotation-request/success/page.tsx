import { Suspense } from "react";
import Page from "@/views/QuotationRequest/Success";

export const metadata = {
  title: "Project Brief Received",
};

export const dynamic = "force-dynamic";

export default function Route() {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
