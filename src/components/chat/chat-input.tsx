"use client";

import { Paperclip, Send, Loader2, FileText } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadResume } from "@/lib/api/upload";
import type { Resume } from "@/lib/api/resumes";

type ChatInputProps = {
  onSend: (message: string) => void;
  onFileUpload?: (fileName: string, fileSize: number) => void;
  disabled?: boolean;
  placeholder?: string;
  resumes?: Resume[];
  selectedResumeId?: string | null;
  onSelectResume?: (resumeId: string) => void;
};

export function ChatInput({
  onSend,
  onFileUpload,
  disabled = false,
  placeholder = "Message Resume RAG Assistant...",
  resumes = [],
  selectedResumeId,
  onSelectResume,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  console.log(resumes);

  const selectedResume = resumes.find((r) => r.resumeId === selectedResumeId);

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes("pdf") && !file.name.endsWith(".pdf")) {
      alert("Please upload a PDF file");
      return;
    }

    // Validate file size (500 KB)
    if (file.size > 500 * 1024) {
      alert("File size must be less than 500 KB");
      return;
    }

    setIsUploading(true);
    try {
      await uploadResume(file);

      // Notify parent component about the upload
      if (onFileUpload) {
        onFileUpload(file.name, file.size);
      }

      // Show success message in chat
      const successMessage = `📄 Uploaded: ${file.name} (${(
        file.size / 1024
      ).toFixed(2)} KB)`;
      onSend(successMessage);
    } catch (error: any) {
      const errorMessage = `❌ Upload failed: ${
        error.response?.data?.error || error.message || "Unknown error"
      }`;
      onSend(errorMessage);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleResumeSelect = (resumeId: string) => {
    if (onSelectResume) {
      onSelectResume(resumeId);
    }
    setIsDialogOpen(false);
  };

  return (
    <div className="">
      <div className="mx-auto max-w-3xl p-4">
        {resumes.length > 0 && (
          <div className="mb-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDialogOpen(true)}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              aria-label="Select Resume"
            >
              <FileText className="h-3 w-3 text-primary shrink-0" />
            </button>
            {selectedResume ? (
              <span className="text-sm text-muted-foreground">
                {selectedResume.name}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">
                No resume selected
              </span>
            )}
          </div>
        )}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Select Resume</DialogTitle>
              <DialogDescription>
                Choose a resume to use for this conversation
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {resumes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No resumes available. Please upload a resume first.
                </p>
              ) : (
                resumes.map((resume) => (
                  <button
                    key={resume.resumeId}
                    type="button"
                    onClick={() => handleResumeSelect(resume.resumeId)}
                    className={`w-full text-left p-3 rounded-md border transition-colors ${
                      selectedResumeId === resume.resumeId
                        ? "bg-primary/10 border-primary"
                        : "hover:bg-accent border-border"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="font-medium">
                        {resume.name ?? "Unknown file name"}
                      </span>
                      {selectedResumeId === resume.resumeId && (
                        <span className="ml-auto text-xs text-primary">
                          Selected
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileSelect}
            className="hidden"
            disabled={disabled || isUploading}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            disabled={disabled || isUploading}
            onClick={handleFileButtonClick}
            aria-label="Attach file"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Paperclip className="h-4 w-4" />
            )}
          </Button>
          <div className="relative flex-1">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className="min-h-[52px] max-h-[200px] resize-none pr-12 overflow-y-auto border-border/50 bg-card/50 focus:bg-card focus:border-border"
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || disabled}
              size="icon"
              className="absolute bottom-2 right-2 h-8 w-8 rounded-lg"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="mt-2 text-xs text-center text-muted-foreground">
          Resume RAG Assistant can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}
