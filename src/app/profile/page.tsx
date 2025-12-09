"use client";

import { FileText, Settings, Upload, User, Loader2 } from "lucide-react";
import { ChatHeader } from "@/components/chat/chat-header";
import { Sidebar } from "@/components/sidebar/sidebar";
import { ProtectedRoute } from "@/components/protected-route";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { uploadResume } from "@/lib/api/upload";
import { useState } from "react";

export default function ProfilePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) {
        setUploadStatus({
          success: false,
          message: "File size must be less than 500 KB",
        });
        return;
      }
      if (!file.type.includes("pdf") && !file.name.endsWith(".pdf")) {
        setUploadStatus({
          success: false,
          message: "Please upload a PDF file",
        });
        return;
      }
      setResumeFile(file);
      setUploadStatus(null);
    }
  };

  const handleUpload = async () => {
    if (!resumeFile) return;

    setIsUploading(true);
    setUploadStatus(null);

    try {
      const response = await uploadResume(resumeFile);
      setUploadStatus({
        success: true,
        message: `Resume uploaded successfully! Processed ${response.numPages} page(s).`,
      });
      setResumeFile(null);
      // Reset file input
      const fileInput = document.querySelector(
        'input[type="file"]'
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (error: any) {
      setUploadStatus({
        success: false,
        message:
          error.response?.data?.error || error.message || "Upload failed",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex h-screen overflow-hidden">
        {sidebarOpen && (
          <>
            <Sidebar />
            {/* Overlay for mobile */}
            <div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          </>
        )}
        <div className="flex flex-1 flex-col">
          <ChatHeader
            title="Profile & Settings"
            onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          />
          <div className="flex-1 overflow-y-auto bg-muted/30 p-6">
            <div className="mx-auto max-w-3xl space-y-8">
              <div>
                <h2 className="mb-1 text-2xl font-semibold">
                  Profile & Settings
                </h2>
                <p className="text-sm text-muted-foreground">
                  Manage your account and preferences
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>Update your profile details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Name</label>
                      <Input placeholder="Your name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input
                        type="email"
                        placeholder="your.email@example.com"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bio</label>
                    <Textarea placeholder="Tell us about yourself" rows={4} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Resume Upload
                  </CardTitle>
                  <CardDescription>
                    Upload your resume (max 500 KB). PDF format preferred.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 transition-colors hover:bg-muted/50">
                      <Upload className="h-4 w-4" />
                      <span className="text-sm font-medium">Choose File</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    {resumeFile && (
                      <div className="flex items-center gap-3 rounded-lg bg-muted/30 p-3">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {resumeFile.name}
                          </div>
                          <div className="mt-0.5 text-xs text-muted-foreground">
                            {(resumeFile.size / 1024).toFixed(2)} KB
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  {uploadStatus && (
                    <div
                      className={`rounded-md p-3 text-sm ${
                        uploadStatus.success
                          ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {uploadStatus.message}
                    </div>
                  )}
                  {resumeFile && (
                    <Button
                      className="w-full sm:w-auto"
                      onClick={handleUpload}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        "Upload Resume"
                      )}
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Settings
                  </CardTitle>
                  <CardDescription>
                    Manage your application settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Default Conversation Type
                    </label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option>Resume Overview</option>
                      <option>Technical Fit</option>
                      <option>Interview Prep</option>
                      <option>Resume Tailoring</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Auto-save conversations
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Automatically save your chat history
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Cancel</Button>
                <Button>Save Changes</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
