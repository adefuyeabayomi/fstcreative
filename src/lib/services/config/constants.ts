export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "";
console.log("API_BASE_URL:", API_BASE_URL);
export const USER_AUTH_BASE_PATH = "/api/v1/user-auth";
export const USER_AUTH_REFRESH_PATH = `${USER_AUTH_BASE_PATH}/refresh`;

export const REQUEST_TIMEOUT_MS = 15_000;
export const AUTH_RETRY_MARKER = "_authRetried" as const;
export const NETWORK_TOAST_ID = "fst-network-status";

export const AUTH_PUBLIC_PATHS = new Set([
  "/register",
  "/verify-email",
  "/resend-otp",
  "/login",
  "/otp",
  "/google",
  "/refresh",
  "/logout",
  "/forgot-password",
  "/reset-password",
]);
