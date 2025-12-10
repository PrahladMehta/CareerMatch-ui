"use client";

import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatHeader } from "@/components/chat/chat-header";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { askQuestion } from "@/lib/api/query";
import { getResumes, type Resume } from "@/lib/api/resumes";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAppDispatch } from "@/store/hooks";
import {
  setLatestConversation,
  addConversation,
} from "@/store/slices/conversationsSlice";
import type { ConversationListItem } from "@/lib/api/conversations";

export default function Home() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [isLoadingResumes, setIsLoadingResumes] = useState(true);

  useEffect(() => {
    loadResumes();
  }, []);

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

  const handleSend = async (message: string) => {
    // Check if resume is selected
    if (!selectedResumeId) {
      alert("Please select a resume first before asking questions.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await askQuestion(message, undefined, selectedResumeId);

      // Navigate to a new conversation with the conversation ID
      if (response.answer.conversationId) {
        // Create a new conversation item and add to Redux
        const newConversation: ConversationListItem = {
          id: response.answer.conversationId,
          title: message.substring(0, 50) || "New Conversation",
          resumeId: selectedResumeId || "",
          lastMessage: {
            id: `msg-${Date.now()}`,
            text: message,
            role: "user",
            createdAt: new Date().toISOString(),
          },
        };

        dispatch(addConversation(newConversation));
        dispatch(setLatestConversation(response.answer.conversationId));
        router.push(`/chat/${response.answer.conversationId}`);
      }
    } catch (error: any) {
      console.error("Failed to send message:", error);
      alert(
        error.response?.data?.error || error.message || "Failed to send message"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResumeUploadSuccess = () => {
    loadResumes();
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
            onMenuClick={() => setSidebarOpen(!sidebarOpen)}
            resumes={resumes}
            selectedResumeId={selectedResumeId}
            onSelectResume={setSelectedResumeId}
            onUploadSuccess={handleResumeUploadSuccess}
          />
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-3xl px-4 py-8">
              {isLoadingResumes ? (
                <div className="flex items-center justify-center py-12">
                  <p className="text-muted-foreground">Loading resumes...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {selectedResumeId && (
                    <WelcomeScreen
                      onSuggestionClick={(suggestion) => {
                        // Handle suggestion clicks if needed
                      }}
                    />
                  )}
                  {!selectedResumeId && resumes.length > 0 && (
                    <div className="flex items-center justify-center py-12">
                      <p className="text-muted-foreground">
                        Please select a resume from the input area below to
                        start asking questions
                      </p>
                    </div>
                  )}
                  {resumes.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 gap-4">
                      <p className="text-muted-foreground text-center">
                        No resumes found. Please upload a resume using the
                        "Upload New Resume" button in the header.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <ChatInput
            onSend={handleSend}
            onFileUpload={() => {}}
            disabled={isLoading || !selectedResumeId}
            placeholder={
              selectedResumeId
                ? "Message Resume RAG Assistant..."
                : "Please select a resume first..."
            }
            resumes={resumes}
            selectedResumeId={selectedResumeId}
            onSelectResume={setSelectedResumeId}
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
