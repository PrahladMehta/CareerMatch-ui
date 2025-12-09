"use client";

import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatHeader } from "@/components/chat/chat-header";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { askQuestion } from "@/lib/api/query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (message: string) => {
    setIsLoading(true);
    try {
      const response = await askQuestion(message);

      // Navigate to a new conversation with the conversation ID
      // For now, we'll create a new route or use the conversation ID
      if (response.answer.conversationId) {
        // You could store this and navigate, or create a new chat route
        router.push(`/chat/${response.answer.conversationId}`);
      }
    } catch (error: any) {
      console.error("Failed to send message:", error);
      // Show error to user
      alert(
        error.response?.data?.error || error.message || "Failed to send message"
      );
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
          <ChatHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <div className="flex-1 overflow-y-auto">
            <WelcomeScreen />
          </div>
          <ChatInput
            onSend={handleSend}
            onFileUpload={() => {}}
            disabled={isLoading}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
