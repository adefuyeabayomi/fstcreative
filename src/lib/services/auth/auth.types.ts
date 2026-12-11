export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface OtpChallenge {
  message: string;
  expiresInMinutes: number;
  requiresOtp?: boolean;
}

export interface SessionResponse {
  user: SessionUser;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}
