import type { AxiosRequestConfig } from "axios";

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  error?: string;
  data: T;
};

export type RetryableRequestConfig = AxiosRequestConfig & {
  _authRetried?: boolean;
};
