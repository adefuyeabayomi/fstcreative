import axios, { type AxiosError, type AxiosResponse } from "axios";
import {
  API_BASE_URL,
  AUTH_PUBLIC_PATHS,
  AUTH_RETRY_MARKER,
  REQUEST_TIMEOUT_MS,
  USER_AUTH_BASE_PATH,
  USER_AUTH_REFRESH_PATH,
} from "./constants";
import type { RetryableRequestConfig } from "./request.types";
import { isNetworkError, notifyNetworkFailure, waitForNetwork } from "./network";

export const requestInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshInFlight: Promise<AxiosResponse<unknown>> | null = null;

function requestPath(url: string | undefined) {
  if (!url) return "";
  return url.replace(API_BASE_URL, "").replace(USER_AUTH_BASE_PATH, "") || "/";
}

function isPublicAuthRequest(url: string | undefined) {
  const path = requestPath(url);
  return AUTH_PUBLIC_PATHS.has(path) || path === USER_AUTH_REFRESH_PATH;
}

function isApplicationApiRequest(url: string | undefined) {
  if (!url) return true;
  return url.startsWith("/api/") || Boolean(API_BASE_URL && url.startsWith(API_BASE_URL));
}

async function refreshUntilOnline() {
  while (true) {
    try {
      return await requestInstance.post(USER_AUTH_REFRESH_PATH, {});
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      await waitForNetwork();
    }
  }
}

function refreshSession() {
  refreshInFlight ??= refreshUntilOnline().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

requestInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // Never replace or reshape a backend error. The original AxiosError,
    // response, status, headers, and response.data are returned to callers.
    if (isNetworkError(error)) {
      notifyNetworkFailure();
      return Promise.reject(error);
    }

    const config = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const isRefreshRequest = requestPath(config?.url) === "/refresh";

    if (
      status === 401 &&
      config &&
      !config[AUTH_RETRY_MARKER] &&
      isApplicationApiRequest(config.url) &&
      !isPublicAuthRequest(config.url) &&
      !isRefreshRequest
    ) {
      config[AUTH_RETRY_MARKER] = true;
      try {
        await refreshSession();
        return requestInstance.request(config);
      } catch (refreshError) {
        // A network failure was already handled by refreshUntilOnline. Only a
        // definitive auth response should clear the local authenticated state.
        if (!isNetworkError(refreshError) && typeof window !== "undefined") {
          window.dispatchEvent(new Event("fst:user-session-expired"));
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
