import api from "./config";

export interface User {
  id: string;
  name: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RegisterResponse {
  id: string;
  name: string;
  createdAt: string;
}

export interface RefreshTokenResponse {
  message: string;
  accessToken: string;
}

/**
 * Register a new user
 */
export async function register(name: string, password: string): Promise<RegisterResponse> {
  const response = await api.post<RegisterResponse>("/create", {
    name,
    password,
  });
  return response.data;
}

/**
 * Login user and get tokens
 */
export async function login(name: string, password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/login", {
    name,
    password,
  });
  
  // Store tokens in localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", response.data.accessToken);
    localStorage.setItem("refreshToken", response.data.refreshToken);
  }
  
  return response.data;
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(): Promise<string> {
  const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
  
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  const response = await api.post<RefreshTokenResponse>("/refresh-token", {
    refreshToken,
  });

  const { accessToken } = response.data;

  if (accessToken && typeof window !== "undefined") {
    localStorage.setItem("accessToken", accessToken);
  }

  return accessToken;
}

/**
 * Logout user (clear tokens)
 */
export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  }
}

/**
 * Get current access token
 */
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return getAccessToken() !== null;
}

