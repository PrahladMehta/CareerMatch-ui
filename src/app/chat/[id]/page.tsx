"use client";

import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage, type Message } from "@/components/chat/chat-message";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { askQuestion } from "@/lib/api/query";
import { getResumes, type Resume } from "@/lib/api/resumes";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchConversation,
  setSelectedConversation,
  setLatestConversation,
  addMessage,
  setTyping,
  updateConversationTitle,
  addConversation,
} from "@/store/slices/conversationsSlice";
import type { ConversationListItem } from "@/lib/api/conversations";

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.id as string;
  const dispatch = useAppDispatch();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redux state
  const {
    selectedConversationId,
    messages: allMessages,
    conversationDetails,
    isTyping,
  } = useAppSelector((state: any) => state.conversations);

  const messages = allMessages[conversationId] || [];
  const conversation = conversationDetails[conversationId];
  const conversationTitle = conversation?.title || "Chat";
  const resumeId = conversation?.resumeId || null;

  // Local state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);

  useEffect(() => {
    // Set selected conversation in Redux
    if (conversationId) {
      dispatch(setSelectedConversation(conversationId));
      dispatch(setLatestConversation(conversationId));
      // Load conversation if not already loaded
      if (!conversationDetails[conversationId]) {
        dispatch(fetchConversation(conversationId));
      }
    }
    // Load resumes
    loadResumes();
  }, [conversationId, dispatch]);

  const loadResumes = async () => {
    try {
      setIsLoadingResumes(true);
      const response = await getResumes();
      setResumes(response.resumes);
    } catch (error: any) {
      console.error("Failed to load resumes:", error);
      setResumes([]);
    } finally {
      setIsLoadingResumes(false);
    }
  };

  const handleResumeUploadSuccess = () => {
    loadResumes();
  };

  useEffect(() => {
    // Auto-scroll to bottom when messages change or typing indicator appears
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleFileUpload = (fileName: string, fileSize: number) => {
    // File upload is handled in ChatInput, which calls onSend with a message
    // The message will contain the file info, so we don't need to do anything extra here
  };

  const handleSend = async (content: string) => {
    // Check if this is a file upload message
    const isFileUpload =
      content.includes("📄 Uploaded:") || content.includes("❌ Upload failed:");

    // Extract file info from upload message
    let fileName: string | undefined;
    let fileSize: number | undefined;

    if (isFileUpload && content.includes("📄 Uploaded:")) {
      const match = content.match(/📄 Uploaded: (.+?) \(([\d.]+) KB\)/);
      if (match) {
        fileName = match[1];
        fileSize = parseFloat(match[2]) * 1024;
      }
    }

    const newUserMessage: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      ...(fileName && { fileName, fileSize }),
    };

    // Add user message to Redux
    dispatch(addMessage({ conversationId, message: newUserMessage }));

    // Don't send API request for file upload messages
    if (isFileUpload) {
      return;
    }

    // Show typing indicator
    dispatch(setTyping(true));

    try {
      const response = await askQuestion(
        content,
        conversationId,
        resumeId || undefined
      );

      // Handle new conversation creation
      if (
        response.answer.conversationId &&
        response.answer.conversationId !== conversationId
      ) {
        const newConversationId = response.answer.conversationId;

        // Create a new conversation item and add to Redux
        const newConversation: ConversationListItem = {
          id: newConversationId,
          title: content.substring(0, 50) || "New Conversation",
          resumeId: resumeId || "",
          lastMessage: {
            id: `msg-${Date.now()}`,
            text: content,
            role: "user",
            createdAt: new Date().toISOString(),
          },
        };

        dispatch(addConversation(newConversation));
        dispatch(setLatestConversation(newConversationId));
        router.push(`/chat/${newConversationId}`);
        return;
      }

      // Build citation text if available
      let citeText: string | undefined;
      if (
        response.answer.citedChunks &&
        response.answer.citedChunks.length > 0
      ) {
        const sources = response.answer.citedChunks
          .map((chunk) => chunk.content.substring(0, 50))
          .join(", ");
        citeText = `Source: ${sources}...`;
      } else if (response.answer.source === "rag") {
        citeText = "Based on your resume";
      }

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        content: response.answer.answer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        cite: citeText,
      };

      // Hide typing and add assistant message
      dispatch(setTyping(false));
      dispatch(addMessage({ conversationId, message: assistantMessage }));

      // Reload conversation to get updated messages from server
      dispatch(fetchConversation(conversationId));
    } catch (error: any) {
      dispatch(setTyping(false));
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        sender: "assistant",
        content: `Error: ${
          error.response?.data?.error ||
          error.message ||
          "Failed to get response"
        }`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      dispatch(addMessage({ conversationId, message: errorMessage }));
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen overflow-hidden">
        {sidebarOpen && (
          <>
            <Sidebar />
            {/* Overlay for mobile */}
            <div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          </>
        )}
        <div className="flex flex-1 flex-col">
          <ChatHeader
            title={conversationTitle}
            onMenuClick={() => setSidebarOpen(!sidebarOpen)}
            resumes={resumes}
            selectedResumeId={resumeId}
            onSelectResume={(_id: string) => {
              // Resume selection is handled at conversation level
            }}
            onUploadSuccess={handleResumeUploadSuccess}
          />
          <div className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">
                  No messages yet. Start the conversation.
                </p>
              </div>
            ) : (
              <div>
                {messages.map((message: Message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isTyping && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          <ChatInput
            onSend={handleSend}
            onFileUpload={handleFileUpload}
            disabled={isTyping}
            resumes={resumes}
            selectedResumeId={resumeId}
            onSelectResume={(id) => {
              // Update resume in conversation if needed
            }}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
