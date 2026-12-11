import { requestInstance } from "../config/axiosInstance";
import type { ApiEnvelope } from "../config/request.types";
import type { ApiService } from "./offerings.types";

export async function getServices(): Promise<ApiService[]> {
  const response = await requestInstance.get<ApiEnvelope<{ services?: ApiService[] }>>(
    "/api/v1/services",
  );
  return response.data.data?.services || [];
}

export type { ApiService, ServicePlan } from "./offerings.types";
