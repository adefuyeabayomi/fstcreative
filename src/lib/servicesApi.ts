export type ServicePlan = {
  id?: string;
  packageType: "regular" | "standard" | "premium";
  serviceGroup?: string | null;
  subgroup: string;
  priceNGN?: number | null;
  priceDollar?: number | null;
  label: string;
  packageDeal: string[];
};

export type ApiService = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  imageUrl: string;
  imageAlt: string;
  points: string[];
  ctaLabel: string;
  ctaHref?: string | null;
  sortOrder: number;
  plans: ServicePlan[];
};

export async function getServices(): Promise<ApiService[]> {
  const response = await fetch("/api/v1/services", { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load services");
  const body = (await response.json()) as { data?: { services?: ApiService[] } };
  return body.data?.services || [];
}
