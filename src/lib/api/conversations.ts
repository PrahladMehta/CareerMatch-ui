import api from "./config";

export interface LastMessage {
  id: string;
  text: string;
  role: "user" | "assistant";
  createdAt: string;
}

export interface ConversationListItem {
  id: string;
  title: string;
  resumeId: string;
  lastMessage: LastMessage;
}

export interface ConversationsListResponse {
  conversations: ConversationListItem[];
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  source: string;
  citedChunks: any[] | null;
  createdAt: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  resumeId: string;
  messageCount: number;
  messages: Message[];
}

export interface ConversationDetailResponse {
  conversation: ConversationDetail;
}

/**
 * Get list of conversations for current user
 */
export async function getConversations(): Promise<ConversationsListResponse> {
  const response = await api.get<ConversationsListResponse>("/conversations");
  return response.data;
}

/**
 * Get a specific conversation with messages
 */
export async function getConversation(
  conversationId: string
): Promise<ConversationDetailResponse> {
  const response = await api.get<ConversationDetailResponse>(
    `/conversations/${conversationId}`
  );
  return response.data;
}
