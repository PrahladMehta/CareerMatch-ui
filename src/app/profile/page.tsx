"use client";

import { FileText, Settings, Upload, User, Loader2, Lock } from "lucide-react";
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
import { getProfile, updateProfile, type Profile } from "@/lib/api/profile";
import { useAuth } from "@/store/hooks/useAuth";
import { useAppDispatch } from "@/store/hooks";
import { setUser } from "@/store/slices/authSlice";
import { useState, useEffect } from "react";

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Profile state
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Load profile on mount
  useEffect(() => {
    loadProfile();
  }, []);

  // Sync form with profile when loaded
  useEffect(() => {
    if (profile && profile.name) {
      setName(profile.name);
    }
  }, [profile]);

  const loadProfile = async () => {
    try {
      setIsLoadingProfile(true);
      setProfileError(null);
      const profileData = await getProfile();
      console.log("Profile data loaded:", profileData); // Debug log
      setProfile(profileData);

      // Set name immediately when profile loads
      if (profileData?.name) {
        setName(profileData.name);
      }
    } catch (error: any) {
      console.error("Failed to load profile:", error); // Debug log
      setProfileError(
        error.response?.data?.error || error.message || "Failed to load profile"
      );
    } finally {
      setIsLoadingProfile(false);
    }
  };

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

  const handleUpdateProfile = async () => {
    setIsUpdating(true);
    setUpdateStatus(null);

    try {
      const updateData: {
        name?: string;
        password?: string;
        currentPassword?: string;
      } = {};

      // Check if updating name (from Profile Information card)
      if (name && name !== profile?.name) {
        updateData.name = name;
      }

      // Check if updating password (from Change Password card)
      if (newPassword || confirmPassword || currentPassword) {
        if (!currentPassword) {
          setUpdateStatus({
            success: false,
            message: "Current password is required to change password",
          });
          setIsUpdating(false);
          return;
        }
        if (!newPassword) {
          setUpdateStatus({
            success: false,
            message: "New password is required",
          });
          setIsUpdating(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setUpdateStatus({
            success: false,
            message: "New passwords do not match",
          });
          setIsUpdating(false);
          return;
        }
        if (newPassword.length < 6) {
          setUpdateStatus({
            success: false,
            message: "New password must be at least 6 characters",
          });
          setIsUpdating(false);
          return;
        }
        updateData.password = newPassword;
        updateData.currentPassword = currentPassword;
      }

      // Only make API call if there are changes
      if (Object.keys(updateData).length === 0) {
        setUpdateStatus({
          success: false,
          message: "No changes to save",
        });
        setIsUpdating(false);
        return;
      }

      const response = await updateProfile(updateData);

      // Update Redux store with new user info
      if (response.user) {
        dispatch(setUser(response.user));
      }

      // Reload profile to get latest data
      await loadProfile();

      // Clear password fields if password was updated
      if (updateData.password) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }

      setUpdateStatus({
        success: true,
        message: response.message || "Profile updated successfully",
      });
    } catch (error: any) {
      setUpdateStatus({
        success: false,
        message:
          error.response?.data?.error ||
          error.message ||
          "Failed to update profile",
      });
    } finally {
      setIsUpdating(false);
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
                  {isLoadingProfile ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">
                        Loading profile...
                      </span>
                    </div>
                  ) : profileError ? (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                      {profileError}
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={loadProfile}
                      >
                        Retry
                      </Button>
                    </div>
                  ) : profile ? (
                    <>
                      <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">
                          Name
                        </label>
                        <div className="text-xs text-muted-foreground mb-1">
                          Current: {profile.name || "Not set"}
                        </div>
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          disabled={isUpdating}
                        />
                      </div>
                      {updateStatus && (
                        <div
                          className={`rounded-md p-3 text-sm ${
                            updateStatus.success
                              ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200"
                              : "bg-destructive/10 text-destructive"
                          }`}
                        >
                          {updateStatus.message}
                        </div>
                      )}
                      <div className="flex justify-end">
                        <Button
                          onClick={handleUpdateProfile}
                          disabled={isUpdating || name === profile.name}
                          size="sm"
                        >
                          {isUpdating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Updating...
                            </>
                          ) : (
                            "Update Name"
                          )}
                        </Button>
                      </div>
                    </>
                  ) : null}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Change Password
                  </CardTitle>
                  <CardDescription>
                    Update your password. Leave blank to keep current password.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="currentPassword"
                      className="text-sm font-medium"
                    >
                      Current Password
                    </label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      disabled={isUpdating}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="newPassword"
                      className="text-sm font-medium"
                    >
                      New Password
                    </label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      disabled={isUpdating}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="confirmPassword"
                      className="text-sm font-medium"
                    >
                      Confirm New Password
                    </label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      disabled={isUpdating}
                    />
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

              {profile && (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      // Reset form to original values
                      if (profile) {
                        setName(profile.name || "");
                      }
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmPassword("");
                      setUpdateStatus(null);
                    }}
                    disabled={isUpdating || isLoadingProfile}
                  >
                    Cancel
                  </Button>
                  {(newPassword || confirmPassword || currentPassword) && (
                    <Button
                      onClick={handleUpdateProfile}
                      disabled={isUpdating || isLoadingProfile}
                    >
                      {isUpdating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
