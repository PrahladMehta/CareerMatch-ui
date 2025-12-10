"use client";

import { FileText, User } from "lucide-react";
import { cn } from "@/lib/utils";

export type Message = {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  cite?: string;
  fileName?: string;
  fileSize?: number;
};

type ChatMessageProps = {
  message: Message;
};

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.sender === "user";

  return (
    <div
      className={cn("group w-full", isUser ? "bg-background" : "bg-card/50")}
    >
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="shrink-0">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg",
                isUser
                  ? "bg-primary/15 text-primary"
                  : "bg-muted/60 text-muted-foreground"
              )}
            >
              {isUser ? (
                <User className="h-4 w-4" />
              ) : (
                <div className="h-2.5 w-2.5 rounded-full bg-primary" />
              )}
            </div>
          </div>

          {/* Message Content */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Header */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                {isUser ? "You" : "Assistant"}
              </span>
              <span className="text-xs text-muted-foreground">
                {message.timestamp}
              </span>
            </div>

            {/* Message Text */}
            <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-0">
              <p className="whitespace-pre-wrap leading-7 text-foreground/90">
                {message.content}
              </p>
            </div>

            {/* File Attachment */}
            {message.fileName && (
              <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/30 px-3 py-2.5 text-sm">
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-foreground truncate">
                    {message.fileName}
                  </div>
                  {message.fileSize && (
                    <div className="text-xs text-muted-foreground">
                      {(message.fileSize / 1024).toFixed(2)} KB
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Citation */}
            {message.cite && (
              <div className="flex items-start gap-2 rounded-lg border border-border/30 bg-muted/20 px-3 py-2 text-xs">
                <FileText className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  <span className="font-medium">Source:</span> {message.cite}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
