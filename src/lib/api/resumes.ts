import api from "./config";

export interface Resume {
  resumeId: string;
  name: string;
}

export interface ResumesResponse {
  resumes: Resume[];
}

/**
 * Get all resumes for the current user
 */
export async function getResumes(): Promise<ResumesResponse> {
  const response = await api.get<ResumesResponse>("/resumes");
  return response.data;
}

