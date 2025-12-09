import api from "./config";

export interface UploadResponse {
  text: string;
  numPages: number;
  metadata: {
    title?: string;
    author?: string;
  };
  version: string;
}

/**
 * Upload resume/PDF file and create embeddings
 */
export async function uploadResume(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  // Axios will automatically set Content-Type with boundary for FormData
  const response = await api.post<UploadResponse>("/upload-content", formData);

  return response.data;
}
