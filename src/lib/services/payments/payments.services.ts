import { requestInstance } from "../config/axiosInstance";
import type { ApiEnvelope } from "../config/request.types";
import type {
  InitializePaymentResult,
  PublicInvoice,
  PublicPaymentStatus,
} from "./payments.types";

export async function getPublicInvoice(publicToken: string): Promise<PublicInvoice> {
  const response = await requestInstance.get<ApiEnvelope<{ invoice: PublicInvoice }>>(
    `/api/v1/public/invoices/${encodeURIComponent(publicToken)}`,
  );
  return response.data.data.invoice;
}

export async function initializePublicPayment(
  publicToken: string,
  input: { mode: "full" | "upfront" | "partial"; amount?: number },
): Promise<InitializePaymentResult> {
  const response = await requestInstance.post<ApiEnvelope<InitializePaymentResult>>(
    `/api/v1/public/invoices/${encodeURIComponent(publicToken)}/payments/initialize`,
    input,
  );
  return response.data.data;
}

export async function getPublicPaymentStatus(paymentId: string): Promise<PublicPaymentStatus> {
  const response = await requestInstance.get<ApiEnvelope<PublicPaymentStatus>>(
    `/api/v1/public/payments/${encodeURIComponent(paymentId)}/status`,
  );
  return response.data.data;
}
