"use client";

import { useEffect, useState } from "react";

import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Field, FieldGrid } from "@/components/editor/fields";
import { useResumeStore } from "@/lib/hooks/use-resume-store";
import { UserProfile } from "@/lib/types";
import { useWorkspace } from "./workspace-context";

export function ProfileSheet() {
  const { profileOpen, setProfileOpen } = useWorkspace();
  const { userProfile, updateUserProfile, activeResume, updateActiveResume } = useResumeStore();
  const [draft, setDraft] = useState<UserProfile>(userProfile);

  // Start from the saved profile every time the sheet opens
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset the draft each time the sheet opens
    if (profileOpen) setDraft(userProfile);
  }, [profileOpen, userProfile]);

  const set = (field: keyof UserProfile) => (value: string) => setDraft((d) => ({ ...d, [field]: value }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(userProfile);

  return (
    <Sheet open={profileOpen} onOpenChange={setProfileOpen}>
      <SheetContent side="left" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Default profile</SheetTitle>
          <SheetDescription>Pre-fills the personal details of every new resume you create.</SheetDescription>
        </SheetHeader>

        <form
          id="profile-form"
          className="min-h-0 flex-1 overflow-y-auto p-4"
          onSubmit={(e) => {
            e.preventDefault();
            updateUserProfile(draft);
            setProfileOpen(false);
          }}
        >
          <FieldGrid>
            <Field wide label="Full name" value={draft.name} onChange={set("name")} />
            <Field wide label="Email" type="email" value={draft.email} onChange={set("email")} />
            <Field label="Phone" value={draft.phone} onChange={set("phone")} />
            <Field label="Location" value={draft.location} onChange={set("location")} />
            <Field label="LinkedIn" value={draft.linkedin} onChange={set("linkedin")} />
            <Field label="Website" value={draft.website} onChange={set("website")} />
            <Field wide multiline rows={5} label="Summary" value={draft.summary} onChange={set("summary")} />
          </FieldGrid>

          {activeResume && (
            <div className="mt-5 rounded-lg border bg-muted/40 p-3 text-sm">
              <p className="text-muted-foreground">
                Want these details in “{activeResume.title}” too?
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => updateActiveResume({ ...activeResume, personalInfo: { ...activeResume.personalInfo, ...draft } })}
              >
                Apply to this resume
              </Button>
            </div>
          )}
        </form>

        <SheetFooter className="flex-row justify-end border-t">
          <Button variant="outline" onClick={() => setProfileOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" form="profile-form" disabled={!dirty}>
            Save profile
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
