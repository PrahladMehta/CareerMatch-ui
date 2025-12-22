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
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchConversations,
  setSelectedConversation,
} from "@/store/slices/conversationsSlice";

export function Sidebar() {
  const [searchQuery, setSearchQuery] = useState("");
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  // Redux state
  const {
    conversations,
    isLoading,
    error,
    selectedConversationId,
    latestConversationId,
    hasLoadedConversations,
  } = useAppSelector((state) => state.conversations);

  useEffect(() => {
    // Only fetch conversations if they haven't been loaded yet
    if (!hasLoadedConversations && !isLoading) {
      dispatch(fetchConversations());
    }
  }, [dispatch, hasLoadedConversations, isLoading]);

  // Update selected conversation when pathname changes
  useEffect(() => {
    if (pathname.startsWith("/chat/")) {
      const conversationId = pathname.split("/chat/")[1];
      if (conversationId) {
        dispatch(setSelectedConversation(conversationId));
      }
    }
  }, [pathname, dispatch]);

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
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-muted/30 transition-all duration-300 ease-in-out lg:relative lg:z-auto">
      <div className="bg-background p-4 transition-colors duration-200">
        <div className="mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors duration-200">
            Conversations
          </h2>
        </div>
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-all duration-200 ease-in-out hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 transition-transform duration-200" />
          New Chat
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto bg-background p-4 transition-colors duration-200">
        <div className="mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors duration-200" />
            <Input
              type="search"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 pl-9 transition-all duration-200 focus:ring-2"
            />
          </div>
        </div>

        <div className="space-y-1"></div>
        {isLoading ? (
          <div className="flex items-center justify-center py-8 transition-opacity duration-300">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground transition-colors duration-200" />
          </div>
        ) : error ? (
          <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive transition-all duration-300">
            {error}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground transition-opacity duration-300">
            {searchQuery ? "No conversations found" : "No conversations yet"}
          </div>
        ) : (
          filteredConversations.map((conversation, index) => {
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
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ease-in-out",
                  isActive
                    ? "bg-primary/10 text-primary font-medium shadow-sm"
                    : "hover:bg-muted/50 hover:shadow-sm"
                )}
                style={{
                  animationDelay: `${index * 20}ms`,
                }}
              >
                <MessageSquare className="h-4 w-4 shrink-0 transition-all duration-200" />
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium transition-colors duration-200">
                    {title}
                  </div>
                  {conversation.lastMessage && (
                    <div className="mt-0.5 text-xs text-muted-foreground transition-colors duration-200">
                      {formatTimeAgo(conversation.lastMessage.createdAt)}
                    </div>
                  )}
                </div>
              </Link>
            );
          })
        )}
      </div>

      <div className="bg-muted/30 p-4 transition-colors duration-200">
        <div className="space-y-1">
          <Link
            href="/profile"
            className="inline-flex w-full items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 ease-in-out hover:bg-accent hover:text-accent-foreground hover:shadow-sm active:scale-[0.98]"
          >
            <Settings className="h-4 w-4 transition-transform duration-200" />
            Profile
          </Link>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-start gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all duration-200 ease-in-out hover:bg-accent hover:text-accent-foreground hover:shadow-sm active:scale-[0.98]"
          >
            <Upload className="h-4 w-4 transition-transform duration-200" />
            Upload Resume
          </Link>
        </div>
      </div>
    </aside>
  );
}
