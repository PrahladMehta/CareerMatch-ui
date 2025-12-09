"use client";

import {
  MessageSquare,
  Plus,
  Search,
  Settings,
  Upload,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getConversations,
  type ConversationListItem,
} from "@/lib/api/conversations";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<ConversationListItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    loadConversations();
  }, []);

  // Refresh conversations when pathname changes (new conversation created)
  useEffect(() => {
    if (pathname.startsWith("/chat/")) {
      loadConversations();
    }
  }, [pathname]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getConversations();
      setConversations(response.conversations);
    } catch (err: any) {
      console.error("Failed to load conversations:", err);
      setError(
        err.response?.data?.error ||
          err.message ||
          "Failed to load conversations"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  const filteredConversations = conversations.filter((conv) =>
    (conv.title || conv.lastMessage?.text || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-muted/30 lg:relative lg:z-auto">
      <div className="bg-background p-4">
        <div className="mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Conversations
          </h2>
        </div>
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto bg-background p-4">
        <div className="mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-9"
            />
          </div>
        </div>

        <div className="space-y-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
              {error}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              {searchQuery ? "No conversations found" : "No conversations yet"}
            </div>
          ) : (
            filteredConversations.map((conversation) => {
              const isActive = pathname === `/chat/${conversation.id}`;
              const title =
                conversation.title ||
                conversation.lastMessage?.text?.substring(0, 30) ||
                "New Conversation";
              return (
                <Link
                  key={conversation.id}
                  href={`/chat/${conversation.id}`}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted/50"
                  )}
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{title}</div>
                    {conversation.lastMessage && (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        {formatTimeAgo(conversation.lastMessage.createdAt)}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-muted/30 p-4">
        <div className="space-y-1">
          <Link
            href="/profile"
            className="inline-flex w-full items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Settings className="h-4 w-4" />
            Profile
          </Link>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Upload className="h-4 w-4" />
            Upload Resume
          </Link>
        </div>
      </div>
    </aside>
  );
}
