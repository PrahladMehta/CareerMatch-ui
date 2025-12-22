"use client";

import { FileText, User } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
            <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-0 prose-headings:my-2 prose-headings:font-semibold prose-h1:text-xl prose-h2:text-lg prose-h3:text-base prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-code:text-sm prose-code:bg-muted/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-muted/30 prose-pre:p-3 prose-pre:rounded-lg prose-pre:overflow-x-auto prose-blockquote:border-l-4 prose-blockquote:border-primary/50 prose-blockquote:pl-4 prose-blockquote:italic prose-strong:font-semibold prose-a:text-primary prose-a:underline hover:prose-a:text-primary/80">
              {isUser ? (
                <p className="whitespace-pre-wrap leading-7 text-foreground/90">
                  {message.content}
                </p>
              ) : (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  className="leading-7 text-foreground/90"
                  components={{
                    p: ({ children }) => (
                      <p className="mb-2 last:mb-0">{children}</p>
                    ),
                    h1: ({ children }) => (
                      <h1 className="text-xl font-semibold mb-2 mt-4 first:mt-0">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-lg font-semibold mb-2 mt-4 first:mt-0">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-base font-semibold mb-2 mt-4 first:mt-0">
                        {children}
                      </h3>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside mb-2 space-y-1">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside mb-2 space-y-1">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="ml-4">{children}</li>
                    ),
                    code: ({ children, className }) => {
                      const isInline = !className;
                      return isInline ? (
                        <code className="bg-muted/50 px-1 py-0.5 rounded text-sm font-mono">
                          {children}
                        </code>
                      ) : (
                        <code className={className}>{children}</code>
                      );
                    },
                    pre: ({ children }) => (
                      <pre className="bg-muted/30 p-3 rounded-lg overflow-x-auto mb-2">
                        {children}
                      </pre>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-primary/50 pl-4 italic my-2">
                        {children}
                      </blockquote>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold">{children}</strong>
                    ),
                    em: ({ children }) => (
                      <em className="italic">{children}</em>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline hover:text-primary/80"
                      >
                        {children}
                      </a>
                    ),
                    hr: () => <hr className="my-4 border-border" />,
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-2">
                        <table className="min-w-full border-collapse border border-border">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-muted/50">{children}</thead>
                    ),
                    tbody: ({ children }) => <tbody>{children}</tbody>,
                    tr: ({ children }) => (
                      <tr className="border-b border-border">{children}</tr>
                    ),
                    th: ({ children }) => (
                      <th className="border border-border px-3 py-2 text-left font-semibold">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-border px-3 py-2">{children}</td>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              )}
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
            {/* {message.cite && (
              <div className="flex items-start gap-2 rounded-lg border border-border/30 bg-muted/20 px-3 py-2 text-xs">
                <FileText className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground" />
                <span className="text-muted-foreground">
                  <span className="font-medium">Source:</span> {message.cite}
                </span>
              </div>
            )} */}
          </div>
        </div>
      </div>
    </div>
  );
}
