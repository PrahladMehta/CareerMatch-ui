"use client";

import { Paperclip, Send, Loader2 } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { uploadResume } from "@/lib/api/upload";

type ChatInputProps = {
  onSend: (message: string) => void;
  onFileUpload?: (fileName: string, fileSize: number) => void;
  disabled?: boolean;
  placeholder?: string;
};

export function ChatInput({
  onSend,
  onFileUpload,
  disabled = false,
  placeholder = "Message Resume RAG Assistant...",
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="">
      <div className="mx-auto max-w-3xl p-4">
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
              className="min-h-[52px] max-h-[200px] resize-none pr-12 overflow-y-auto"
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || disabled}
              size="icon"
              className="absolute bottom-2 right-2 h-8 w-8"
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
