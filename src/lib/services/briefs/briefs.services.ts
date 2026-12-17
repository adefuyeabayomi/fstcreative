import { requestInstance } from "../config/axiosInstance";
import type { ApiEnvelope } from "../config/request.types";

export interface ProjectBriefPackageInput {
  serviceId: string;
  serviceSlug: string;
  serviceTitle: string;
  packageType: "regular" | "standard" | "premium";
  packageLabel: string;
  servicePlanId?: string | null;
  priceNGN?: number | null;
  priceDollar?: number | null;
  packageDeal: string[];
}

export interface SubmitProjectBriefInput {
  name: string;
  email: string;
  phone?: string | null;
  companyName?: string | null;
  goals?: string | null;
  projectDetails?: string | null;
  preferredStartDate?: string | null;
  budgetRange?: string | null;
  preferredContactMethod?: string | null;
  items: ProjectBriefPackageInput[];
  customItems: Array<{ description: string }>;
  source?: "PRICING" | "QUOTATION" | "DASHBOARD";
}

export interface SubmittedBriefSummary {
  id: string;
  reference: string;
  name: string;
  email: string;
  status: string;
  estimatedTotal: number | null;
  currency: string;
  createdAt: string;
}

export async function submitProjectBrief(
  input: SubmitProjectBriefInput,
): Promise<SubmittedBriefSummary> {
  const response = await requestInstance.post<ApiEnvelope<{ brief: SubmittedBriefSummary }>>(
    "/api/v1/public/project-briefs",
    input,
  );
  return response.data.data.brief;
}
