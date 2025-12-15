import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  getConversations,
  getConversation,
  type ConversationListItem,
  type ConversationDetail,
} from "@/lib/api/conversations";
import type { Message } from "@/components/chat/chat-message";

// Convert API message to UI message
const convertToUIMessage = (msg: any): Message => ({
  id: msg.id,
  sender: msg.role === "user" ? "user" : "assistant",
  content: msg.text,
  timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
  cite:
    msg.citedChunks && msg.citedChunks.length > 0
      ? `Source: ${msg.citedChunks
          .map((c: any) => c.content?.substring(0, 50))
          .join(", ")}...`
      : msg.source === "rag"
      ? "Based on your resume"
      : undefined,
});

interface ConversationsState {
  conversations: ConversationListItem[];
  selectedConversationId: string | null;
  latestConversationId: string | null;
  conversationDetails: Record<string, ConversationDetail>;
  messages: Record<string, Message[]>;
  isLoading: boolean;
  isLoadingMessages: boolean;
  isTyping: boolean;
  error: string | null;
  hasLoadedConversations: boolean; // Track if conversations have been loaded
}

const initialState: ConversationsState = {
  conversations: [],
  selectedConversationId: null,
  latestConversationId: null,
  conversationDetails: {},
  messages: {},
  isLoading: false,
  isLoadingMessages: false,
  isTyping: false,
  error: null,
  hasLoadedConversations: false,
};

// Async thunks
export const fetchConversations = createAsyncThunk(
  "conversations/fetchConversations",
  async () => {
    const response = await getConversations();
    return response.conversations;
  }
);

export const fetchConversation = createAsyncThunk(
  "conversations/fetchConversation",
  async (conversationId: string) => {
    const response = await getConversation(conversationId);
    return response.conversation;
  }
);

const conversationsSlice = createSlice({
  name: "conversations",
  initialState,
  reducers: {
    setSelectedConversation: (state, action: PayloadAction<string | null>) => {
      state.selectedConversationId = action.payload;
    },
    setLatestConversation: (state, action: PayloadAction<string>) => {
      state.latestConversationId = action.payload;
      // Also set as selected if no conversation is selected
      if (!state.selectedConversationId) {
        state.selectedConversationId = action.payload;
      }
    },
    addMessage: (
      state,
      action: PayloadAction<{ conversationId: string; message: Message }>
    ) => {
      const { conversationId, message } = action.payload;
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(message);

      // Update last message in conversations list
      const conversation = state.conversations.find(
        (c) => c.id === conversationId
      );
      if (conversation) {
        conversation.lastMessage = {
          id: message.id,
          text: message.content,
          role: message.sender === "user" ? "user" : "assistant",
          createdAt: new Date().toISOString(),
        };
        // Move conversation to top of list (most recent)
        const index = state.conversations.findIndex(
          (c) => c.id === conversationId
        );
        if (index > 0) {
          state.conversations.splice(index, 1);
          state.conversations.unshift(conversation);
        }
      }
    },
    updateMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        messageId: string;
        updates: Partial<Message>;
      }>
    ) => {
      const { conversationId, messageId, updates } = action.payload;
      const messages = state.messages[conversationId];
      if (messages) {
        const index = messages.findIndex((m) => m.id === messageId);
        if (index !== -1) {
          messages[index] = { ...messages[index], ...updates };
        }
      }
    },
    setTyping: (state, action: PayloadAction<boolean>) => {
      state.isTyping = action.payload;
    },
    updateConversationTitle: (
      state,
      action: PayloadAction<{ conversationId: string; title: string }>
    ) => {
      const { conversationId, title } = action.payload;
      // Update in conversations list
      const conversation = state.conversations.find(
        (c) => c.id === conversationId
      );
      if (conversation) {
        conversation.title = title;
      }
      // Update in conversation details
      if (state.conversationDetails[conversationId]) {
        state.conversationDetails[conversationId].title = title;
      }
    },
    updateConversationResumeId: (
      state,
      action: PayloadAction<{ conversationId: string; resumeId: string }>
    ) => {
      const { conversationId, resumeId } = action.payload;
      // Update in conversations list
      const conversation = state.conversations.find(
        (c) => c.id === conversationId
      );
      if (conversation) {
        conversation.resumeId = resumeId;
      }
      // Update in conversation details
      if (state.conversationDetails[conversationId]) {
        state.conversationDetails[conversationId].resumeId = resumeId;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    addConversation: (state, action: PayloadAction<ConversationListItem>) => {
      // Add new conversation to the beginning of the list if it doesn't exist
      const existingIndex = state.conversations.findIndex(
        (c) => c.id === action.payload.id
      );
      if (existingIndex === -1) {
        state.conversations.unshift(action.payload);
      } else {
        // Update existing conversation
        state.conversations[existingIndex] = action.payload;
      }
      // Update latest conversation
      state.latestConversationId = action.payload.id;
      if (!state.selectedConversationId) {
        state.selectedConversationId = action.payload.id;
      }
    },
    updateConversationInList: (
      state,
      action: PayloadAction<{
        conversationId: string;
        updates: Partial<ConversationListItem>;
      }>
    ) => {
      const { conversationId, updates } = action.payload;
      const index = state.conversations.findIndex(
        (c) => c.id === conversationId
      );
      if (index !== -1) {
        state.conversations[index] = {
          ...state.conversations[index],
          ...updates,
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch conversations
      .addCase(fetchConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload;
        state.hasLoadedConversations = true;
        // Set latest conversation if available
        if (action.payload.length > 0 && !state.latestConversationId) {
          const latest = action.payload[0];
          state.latestConversationId = latest.id;
          if (!state.selectedConversationId) {
            state.selectedConversationId = latest.id;
          }
        }
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || "Failed to load conversations";
      })
      // Fetch conversation details
      .addCase(fetchConversation.pending, (state, action) => {
        // Set loading state only if messages don't exist for this conversation (initial load)
        const conversationId = action.meta.arg;
        if (
          !state.messages[conversationId] ||
          state.messages[conversationId].length === 0
        ) {
          state.isLoadingMessages = true;
        }
        state.error = null;
      })
      .addCase(fetchConversation.fulfilled, (state, action) => {
        // Set loading to false after conversation is loaded
        state.isLoadingMessages = false;
        const conversation = action.payload;
        state.conversationDetails[conversation.id] = conversation;
        // Convert and store messages
        state.messages[conversation.id] =
          conversation.messages.map(convertToUIMessage);

        // Update conversation in list if it exists, or add it if it doesn't
        const existingIndex = state.conversations.findIndex(
          (c) => c.id === conversation.id
        );
        if (existingIndex !== -1) {
          // Update existing conversation
          const lastMsg =
            conversation.messages[conversation.messages.length - 1];
          if (lastMsg) {
            state.conversations[existingIndex].lastMessage = {
              id: lastMsg.id,
              text: lastMsg.text,
              role: lastMsg.role,
              createdAt: lastMsg.createdAt,
            };
          }
          state.conversations[existingIndex].title = conversation.title;
        } else if (conversation.messages.length > 0) {
          // Add new conversation to list if it has messages
          const lastMsg =
            conversation.messages[conversation.messages.length - 1];
          const newConversationItem: ConversationListItem = {
            id: conversation.id,
            title: conversation.title,
            resumeId: conversation.resumeId,
            lastMessage: {
              id: lastMsg.id,
              text: lastMsg.text,
              role: lastMsg.role,
              createdAt: lastMsg.createdAt,
            },
          };
          state.conversations.unshift(newConversationItem);
        }
      })
      .addCase(fetchConversation.rejected, (state, action) => {
        // Set loading to false on error
        state.isLoadingMessages = false;
        state.error = action.error.message || "Failed to load conversation";
      });
  },
});

export const {
  setSelectedConversation,
  setLatestConversation,
  addMessage,
  updateMessage,
  setTyping,
  updateConversationTitle,
  updateConversationResumeId,
  clearError,
  addConversation,
  updateConversationInList,
} = conversationsSlice.actions;

export default conversationsSlice.reducer;
