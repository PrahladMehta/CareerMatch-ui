"use client";

import { LogOut, Menu, Upload, Loader2, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { uploadResume } from "@/lib/api/upload";
import { useRef, useState } from "react";
import type { Resume } from "@/lib/api/resumes";

type ChatHeaderProps = {
  title?: string;
  onMenuClick?: () => void;
  resumes?: Resume[];
  selectedResumeId?: string | null;
  onSelectResume?: (resumeId: string) => void;
  onUploadSuccess?: () => void;
};

export function ChatHeader({
  title,
  onMenuClick,
  resumes = [],
  selectedResumeId,
  onSelectResume,
  onUploadSuccess,
}: ChatHeaderProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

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
      // Reload resumes after successful upload
      if (onUploadSuccess) {
        onUploadSuccess();
      }
      alert(`Successfully uploaded ${file.name}`);
    } catch (error: any) {
      alert(
        `Upload failed: ${
          error.response?.data?.error || error.message || "Unknown error"
        }`
      );
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <header className="flex h-14 items-center justify-between bg-background px-6 shadow-sm">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="h-9 w-9 shrink-0"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <h1 className="text-lg font-semibold shrink-0">
          {title || "Resume Assistant"}
        </h1>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isUploading}
        />
        <div className="hidden sm:flex items-center gap-2">
          <FileText className="h-3 w-3 text-primary shrink-0" />
          <Button
            variant="outline"
            size="sm"
            onClick={handleUploadClick}
            disabled={isUploading}
            className="inline-flex items-center gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                {resumes.length === 0 ? "Upload New Resume" : "Add New Resume"}
              </>
            )}
          </Button>
        </div>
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
