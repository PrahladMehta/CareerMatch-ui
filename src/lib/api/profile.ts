import api from "./config";

export interface Profile {
  id: string;
  name: string;
  createdAt?: string;
}

export interface UpdateProfileRequest {
  name?: string;
  password?: string;
  currentPassword?: string;
}

export interface UpdateProfileResponse {
  message: string;
  user: Profile;
}

/**
 * Get user profile
 */
export async function getProfile(): Promise<Profile> {
  const response = await api.get<Profile>("/profile");
  return response.data;
}

/**
 * Update user profile
 */
export async function updateProfile(
  data: UpdateProfileRequest
): Promise<UpdateProfileResponse> {
  const response = await api.put<UpdateProfileResponse>("/profile", data);
  return response.data;
}
