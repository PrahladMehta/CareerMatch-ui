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
      className={cn(
        "group px-6 py-5",
        isUser ? "bg-background" : "bg-muted/30"
      )}
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex items-center gap-3">
          <div
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              isUser ? "bg-primary/10 text-primary" : "bg-muted text-foreground"
            )}
          >
            {isUser ? (
              <User className="h-4 w-4" />
            ) : (
              <div className="h-2 w-2 rounded-full bg-primary" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              {isUser ? "You" : "Assistant"}
            </span>
            <span className="text-xs text-muted-foreground">
              {message.timestamp}
            </span>
          </div>
        </div>
        <div className="ml-11">
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="whitespace-pre-wrap leading-relaxed text-foreground">
              {message.content}
            </p>
          </div>
          {message.fileName && (
            <div className="mt-3 flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <div className="flex-1">
                <div className="font-medium text-foreground">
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
          {message.cite && (
            <div className="mt-3 flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              <FileText className="h-3 w-3 shrink-0" />
              <span>
                <span className="font-medium">Source:</span> {message.cite}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
