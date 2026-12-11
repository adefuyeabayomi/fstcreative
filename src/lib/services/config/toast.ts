import type { AxiosError } from "axios";
import { toast } from "sonner";

type ErrorPayload = {
  message?: unknown;
  error?: unknown;
};

export function getRequestErrorMessage(error: unknown, fallback = "Request failed") {
  const axiosError = error as AxiosError<ErrorPayload> | null;
  const payload = axiosError?.response?.data;
  if (payload && typeof payload === "object") {
    if (typeof payload.message === "string") return payload.message;
    if (typeof payload.error === "string") return payload.error;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function showRequestError(error: unknown, fallback?: string) {
  toast.error(getRequestErrorMessage(error, fallback));
}

export { toast };
