"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ResumeData, UserProfile } from "@/lib/types";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { useConfirm } from "@/lib/hooks/use-confirm";
import { ConfirmModal } from "@/components/confirm-modal";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { ResumeGrid } from "@/components/dashboard/resume-grid";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default function DashboardPage() {
  const router = useRouter();
  const {
    userProfile,
    resumes,
    createNewResume,
    deleteResume,
    updateUserProfile,
    setActiveResume,
  } = useResumeStore();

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

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div
      style={{ "--theme-color": resumes[0]?.themeColor ?? "#000000" } as React.CSSProperties}
      className="flex flex-col min-h-screen bg-background text-foreground"
    >
      <main className="flex-1 w-full px-4 py-8 sm:px-6 lg:px-8 pb-24">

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
