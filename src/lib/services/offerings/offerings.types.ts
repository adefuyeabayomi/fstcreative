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
