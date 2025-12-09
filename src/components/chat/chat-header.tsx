"use client";

import { LogOut, Menu, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

type ChatHeaderProps = {
  title?: string;
  onMenuClick?: () => void;
};

export function ChatHeader({ title, onMenuClick }: ChatHeaderProps) {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="flex h-14 items-center justify-between bg-background px-6 shadow-sm">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="h-9 w-9"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <h1 className="text-lg font-semibold">
          {title || "Resume Assistant"}
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <a
          href="/profile"
          className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground sm:inline-flex"
        >
          <Upload className="h-4 w-4" />
          Upload Resume
        </a>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          className="h-9 w-9"
          aria-label="Logout"
        >
          <LogOut className="h-4 w-4" />
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
