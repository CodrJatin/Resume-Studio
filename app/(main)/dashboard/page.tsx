"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ResumeData, UserProfile } from "@/lib/types";
import { useAuth } from "@/lib/hooks/use-auth";
import { useConfirm } from "@/lib/hooks/use-confirm";
import { ConfirmModal } from "@/components/confirm-modal";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { ResumeGrid } from "@/components/dashboard/resume-grid";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default function DashboardPage() {
  const router = useRouter();
  const {
    isLoggedIn,
    userProfile,
    resumes,
    createNewResume,
    deleteResume,
    updateUserProfile,
    setActiveResume,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<"resumes" | "profile">("resumes");
  const [profileState, setProfileState] = useState<UserProfile>(userProfile);

  const { confirmConfig, triggerConfirm, closeConfirm } = useConfirm();

  // Sync internal state with context value
  useEffect(() => {
    setProfileState(userProfile);
  }, [userProfile]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(profileState);
  };

  const handleCreateNew = () => {
    createNewResume();
    router.push("/");
  };

  const handleOpenResume = (resume: ResumeData) => {
    setActiveResume(resume);
    toast.success(`Opening "${resume.title}"`);
    router.push("/");
  };

  const handleDeleteResume = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerConfirm({
      title: "Delete Resume",
      description: `Permanently delete "${title}"? This action cannot be undone.`,
      confirmText: "Delete",
      variant: "danger",
      onConfirm: () => {
        deleteResume(id);
      },
    });
  };

  // ── Cloud Sync Alert Banner ───────────────────────────────────────────────

  const CloudBanner = () => {
    if (isLoggedIn) return null;
    return (
      <div className="mb-6 p-4 bg-muted border border-border rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex gap-3.5 items-center">
          <div className="h-10 w-10 bg-black dark:bg-white text-white dark:text-black rounded-lg flex items-center justify-center shrink-0 shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5">
              <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.42-3.79-3.21-6-6.5-6C5.9 5 3 7.9 3 11.5c0 2.21 1.79 4 4 4h2" />
              <path d="M12 13v8" />
              <path d="m9 16 3-3 3 3" />
            </svg>
          </div>
          <div className="space-y-0.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-foreground">Cloud Sync Disabled</h4>
            <p className="text-[11px] text-muted-foreground leading-normal">
              Sign in to securely back up your resumes, edit a master profile, and sync across all your devices.
            </p>
          </div>
        </div>
        <button
          onClick={() => router.push("/login")}
          className="btn-primary text-xs shrink-0 self-stretch sm:self-auto flex items-center justify-center gap-1.5 cursor-pointer py-2.5"
        >
          Sign In / Connect
        </button>
      </div>
    );
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{ "--theme-color": resumes[0]?.themeColor ?? "#000000" } as React.CSSProperties}
      className="flex flex-col min-h-screen bg-background text-foreground"
    >
      <main className="flex-1 w-full px-4 py-8 sm:px-6 lg:px-8 pb-24">
        
        {/* Cloud sync prompt banner */}
        <CloudBanner />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          <DashboardSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onCreateNew={handleCreateNew}
          />

          <div className="md:col-span-3">
            {activeTab === "resumes" && (
              <ResumeGrid
                resumes={resumes}
                onCreateNew={handleCreateNew}
                onOpenResume={handleOpenResume}
                onDeleteResume={handleDeleteResume}
              />
            )}
            {activeTab === "profile" && (
              <ProfileForm
                profile={profileState}
                onChange={setProfileState}
                onSave={handleSaveProfile}
              />
            )}
          </div>
        </div>
      </main>

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        description={confirmConfig.description}
        confirmText={confirmConfig.confirmText}
        variant={confirmConfig.variant}
      />
    </div>
  );
}
