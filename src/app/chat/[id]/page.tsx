"use client";

import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessage, type Message } from "@/components/chat/chat-message";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { askQuestion } from "@/lib/api/query";
import { getConversation } from "@/lib/api/conversations";
import { useParams } from "next/navigation";
import { useState, useEffect, useRef } from "react";

export default function ChatPage() {
  const params = useParams();
  const conversationId = params.id as string;
  const [messages, setMessages] = useState<Message[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [conversationTitle, setConversationTitle] = useState<string>("Chat");
  const [resumeId, setResumeId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load conversation messages when conversationId changes
    if (conversationId) {
      loadConversation();
    }
  }, [conversationId]);

  const loadConversation = async () => {
    try {
      setIsLoadingMessages(true);
      const response = await getConversation(conversationId);
      const conversation = response.conversation;

      setConversationTitle(conversation.title || "Chat");
      setResumeId(conversation.resumeId || null);

      // Convert API messages to UI messages
      const uiMessages: Message[] = conversation.messages.map((msg) => ({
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
      }));

      setMessages(uiMessages);
    } catch (error: any) {
      console.error("Failed to load conversation:", error);
      // If conversation doesn't exist, start with empty messages
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  useEffect(() => {
    // Auto-scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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

    setMessages((prev) => [...prev, newUserMessage]);

    // Don't send API request for file upload messages
    if (isFileUpload) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await askQuestion(
        content,
        conversationId,
        resumeId || undefined
      );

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

      setMessages((prev) => [...prev, assistantMessage]);

      // Reload conversation to get updated messages from server
      // This ensures we have the correct message IDs and structure
      await loadConversation();
    } catch (error: any) {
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
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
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
          />
          <div className="flex-1 overflow-y-auto">
            {isLoadingMessages ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Loading conversation...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">
                  No messages yet. Start the conversation.
                </p>
              </div>
            ) : (
              <div>
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          <ChatInput
            onSend={handleSend}
            onFileUpload={handleFileUpload}
            disabled={isLoading || isLoadingMessages}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
