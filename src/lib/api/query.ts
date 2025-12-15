import api from "./config";

export interface CitedChunk {
  id: string;
  score: number;
  content: string;
  documentId: string;
  chunkIndex: number;
  source: string;
}

export interface QueryAnswer {
  conversationId: string;
  answer: string;
  citedChunks?: CitedChunk[];
  source: "rag" | "web" | "job" | "combined" | "error";
}

export interface QueryResponse {
  question: string;
  answer: QueryAnswer;
  timestamp: string;
}

export interface QueryRequest {
  question: string;
  conversationId?: string;
  resumeId?: string;
}

/**
 * Ask a question and get AI-powered answer with RAG context
 */
export async function askQuestion(
  question: string,
  conversationId?: string,
  resumeId?: string
): Promise<QueryResponse> {
  const response = await api.post<QueryResponse>("/query", {
    question,
    conversationId,
    resumeId,
  } as QueryRequest);

  return response.data;
}
