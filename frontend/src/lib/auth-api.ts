import { apiRequest } from "./api";
import type { AuthResponse, MessageResponse, User } from "./types";

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  preferredLocale: "en" | "ja";
}

export const authApi = {
  signup: (payload: SignupPayload) =>
    apiRequest<AuthResponse>("/auth/signup", { method: "POST", body: payload, auth: false }),

  login: (email: string, password: string) =>
    apiRequest<AuthResponse>("/auth/login", { method: "POST", body: { email, password }, auth: false }),

  logout: () => apiRequest<MessageResponse>("/auth/logout", { method: "POST", auth: false }),

  logoutAll: () => apiRequest<MessageResponse>("/auth/logout-all", { method: "POST" }),

  forgotPassword: (email: string) =>
    apiRequest<MessageResponse>("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),

  resetPassword: (token: string, password: string) =>
    apiRequest<MessageResponse>("/auth/reset-password", { method: "POST", body: { token, password }, auth: false }),

  me: () => apiRequest<{ user: User }>("/auth/me"),
};
