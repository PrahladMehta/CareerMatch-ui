"use client";

import { cn } from "@/lib/utils";

export function TypingIndicator() {
  return (
    <div className="group w-full bg-card/50">
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="flex gap-4">
          {/* Avatar */}
          <div className="shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground">
              <div className="h-2.5 w-2.5 rounded-full bg-primary" />
            </div>
          </div>

          {/* Typing Animation */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-foreground">
                Assistant
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-1">
              <div className="flex gap-1">
                <div
                  className={cn(
                    "h-2 w-2 rounded-full bg-muted-foreground/60",
                    "animate-[typing_1.4s_ease-in-out_infinite]"
                  )}
                  style={{ animationDelay: "0ms" }}
                />
                <div
                  className={cn(
                    "h-2 w-2 rounded-full bg-muted-foreground/60",
                    "animate-[typing_1.4s_ease-in-out_infinite]"
                  )}
                  style={{ animationDelay: "200ms" }}
                />
                <div
                  className={cn(
                    "h-2 w-2 rounded-full bg-muted-foreground/60",
                    "animate-[typing_1.4s_ease-in-out_infinite]"
                  )}
                  style={{ animationDelay: "400ms" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

