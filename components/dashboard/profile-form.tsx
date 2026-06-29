"use client";

import { Globe } from "lucide-react";
import { Link2 } from "lucide-react";
import { UserProfile } from "@/lib/types";
import { toast } from "sonner";

interface ProfileFormProps {
  profile: UserProfile;
  onChange: (updated: UserProfile) => void;
  onSave: (e: React.FormEvent) => void;
}

export function ProfileForm({ profile, onChange, onSave }: ProfileFormProps) {
  const setName = (first: string, last: string) =>
    onChange({ ...profile, name: `${first} ${last}`.trim() });

  const firstName = profile.name.split(" ")[0] ?? "";
  const lastName  = profile.name.split(" ").slice(1).join(" ");

  const handleDiscard = () => {
    const saved = localStorage.getItem("user_profile");
    if (saved) onChange(JSON.parse(saved));
    toast.info("Changes discarded");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight">Personal Information</h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          This information forms the core of your resumes. Changes here will auto-populate when you start a new document.
        </p>
      </div>

      <form
        onSubmit={onSave}
        className="bg-background border border-border rounded-2xl p-6 shadow-xs flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          <div className="flex flex-col gap-1.5">
            <label className="form-label">First Name</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setName(e.target.value, lastName)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="form-label">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setName(firstName, e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="form-label">Professional Email</label>
            <input
              type="email"
              required
              value={profile.email}
              onChange={(e) => onChange({ ...profile, email: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="form-label">Phone Number</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => onChange({ ...profile, phone: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="form-label">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => onChange({ ...profile, location: e.target.value })}
            />
          </div>

          {/* Digital presence */}
          <div className="sm:col-span-2 border-t border-border/50 pt-4 mt-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-foreground mb-3">
              Digital Presence
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded border border-border flex items-center justify-center text-muted-foreground bg-muted/40 shrink-0">
                  <Link2 className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="linkedin.com/in/username"
                  value={profile.linkedin}
                  onChange={(e) => onChange({ ...profile, linkedin: e.target.value })}
                  className="flex-1"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded border border-border flex items-center justify-center text-muted-foreground bg-muted/40 shrink-0">
                  <Globe className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  placeholder="portfolio.com"
                  value={profile.website}
                  onChange={(e) => onChange({ ...profile, website: e.target.value })}
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          {/* Professional summary */}
          <div className="flex flex-col gap-1.5 sm:col-span-2 border-t border-border/50 pt-4 mt-2">
            <label className="form-label">Professional Summary</label>
            <textarea
              rows={4}
              value={profile.summary}
              onChange={(e) => onChange({ ...profile, summary: e.target.value })}
              className="resize-y"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border/50 pt-4 mt-2">
          <button type="button" onClick={handleDiscard} className="btn-secondary text-xs px-4 py-2.5">
            Cancel
          </button>
          <button type="submit" className="btn-primary text-xs px-5 py-2.5">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
