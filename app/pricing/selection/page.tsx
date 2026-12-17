import { Suspense } from "react";
import type { Metadata } from "next";
import Page from "@/views/Pricing/selection";

export const metadata: Metadata = {
  title: "Your project brief",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default function Route() {
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
