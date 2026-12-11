import { USER_AUTH_BASE_PATH } from "../config/constants";
import { requestInstance } from "../config/axiosInstance";
import type { ApiEnvelope } from "../config/request.types";
import type { OtpChallenge, RegisterInput, SessionResponse } from "./auth.types";

function unwrap<T>(response: { data: ApiEnvelope<T> }) {
  return response.data.data;
}

export const authServices = {
  register: (data: RegisterInput) =>
    requestInstance
      .post<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/register`, data)
      .then(unwrap),

  verifyEmail: (email: string, otp: string) =>
    requestInstance
      .post<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/verify-email`, { email, otp })
      .then(unwrap),

  resendOtp: (email: string, purpose: "verify_email" | "login") =>
    requestInstance
      .post<ApiEnvelope<OtpChallenge>>(`${USER_AUTH_BASE_PATH}/resend-otp`, { email, purpose })
      .then(unwrap),

  login: (email: string, password: string) =>
    requestInstance
      .post<ApiEnvelope<OtpChallenge>>(`${USER_AUTH_BASE_PATH}/login`, { email, password })
      .then(unwrap),

  verifyOtp: (email: string, otp: string) =>
    requestInstance
      .post<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/otp`, { email, otp })
      .then(unwrap),

  google: (idToken: string) =>
    requestInstance
      .post<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/google`, { idToken })
      .then(unwrap),

  getCurrentUser: () =>
    requestInstance
      .get<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/me`)
      .then(unwrap),

  refresh: () =>
    requestInstance
      .post<ApiEnvelope<SessionResponse>>(`${USER_AUTH_BASE_PATH}/refresh`, {})
      .then(unwrap),

  logout: () =>
    requestInstance
      .post<ApiEnvelope<{ message: string }>>(`${USER_AUTH_BASE_PATH}/logout`, {})
      .then(unwrap),

  forgotPassword: (email: string) =>
    requestInstance
      .post<ApiEnvelope<{ message: string; expiresInMinutes: number }>>(
        `${USER_AUTH_BASE_PATH}/forgot-password`,
        { email },
      )
      .then(unwrap),

  changePassword: (oldPassword: string, newPassword: string) =>
    requestInstance
      .post<ApiEnvelope<{ message: string }>>(`${USER_AUTH_BASE_PATH}/change-password`, {
        oldPassword,
        newPassword,
      })
      .then(unwrap),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    requestInstance
      .post<ApiEnvelope<{ message: string }>>(`${USER_AUTH_BASE_PATH}/reset-password`, {
        email,
        otp,
        newPassword,
      })
      .then(unwrap),
};

export type { OtpChallenge, RegisterInput, SessionResponse, SessionUser } from "./auth.types";
