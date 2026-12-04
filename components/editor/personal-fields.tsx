"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PersonalInfo, ProfileLink } from "@/lib/types";
import { newId } from "@/lib/resume/sections";
import { Field, FieldGrid } from "./fields";
import { PhotoField } from "./photo-field";
import { RichTextarea } from "./rich-textarea";

/** Name, contacts, links, photo and summary: shared by the editor and the default profile. */
export function PersonalFields({
  value,
  onChange,
  highlight = true,
  photo = true,
  photoNote,
  photoMuted,
}: {
  value: PersonalInfo;
  onChange: (patch: Partial<PersonalInfo>) => void;
  highlight?: boolean;
  photo?: boolean;
  /** Why the photo is or isn't on the page with the current template. */
  photoNote?: string;
  photoMuted?: boolean;
}) {
  const hl = (k: string) => (highlight ? `field:${k}` : undefined);
  const text = (k: keyof Omit<PersonalInfo, "links" | "photo">) => (v: string) => onChange({ [k]: v });

  const setLink = (id: string, patch: Partial<ProfileLink>) => onChange({ links: value.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });

  return (
    <FieldGrid>
      {photo && <PhotoField value={value.photo} onChange={(v) => onChange({ photo: v })} note={photoNote} muted={photoMuted} />}
      <Field hl={hl("name")} label="Full name" autoComplete="name" value={value.name} onChange={text("name")} />
      <Field hl={hl("headline")} label="Headline" placeholder="Senior Product Designer" value={value.headline} onChange={text("headline")} />
      <Field hl={hl("email")} label="Email" type="email" autoComplete="email" value={value.email} onChange={text("email")} />
      <Field hl={hl("phone")} label="Phone" type="tel" autoComplete="tel" value={value.phone} onChange={text("phone")} />
      <Field hl={hl("location")} label="Location" placeholder="Pune, India" value={value.location} onChange={text("location")} />
      <Field hl={hl("linkedin")} label="LinkedIn" placeholder="linkedin.com/in/you" value={value.linkedin} onChange={text("linkedin")} />
      <Field hl={hl("github")} label="GitHub" placeholder="github.com/you" value={value.github} onChange={text("github")} />
      <Field hl={hl("website")} label="Website" placeholder="you.dev" value={value.website} onChange={text("website")} />

      <div className="flex flex-col gap-2 sm:col-span-2">
        {value.links.map((l) => (
          <div key={l.id} data-hl={hl(`link:${l.id}`)} className="flex items-center gap-2">
            <Input aria-label="Link label" placeholder="Label, e.g. Portfolio" value={l.label} onChange={(e) => setLink(l.id, { label: e.target.value })} className="w-[38%]" />
            <Input aria-label="Link address" placeholder="dribbble.com/you" value={l.url} onChange={(e) => setLink(l.id, { url: e.target.value })} className="flex-1" />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${l.label || "link"}`}
              className="text-muted-foreground hover:text-destructive"
              onClick={() => onChange({ links: value.links.filter((x) => x.id !== l.id) })}
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start text-muted-foreground"
          onClick={() => onChange({ links: [...value.links, { id: newId("link"), label: "", url: "" }] })}
        >
          <Plus /> Add a link
        </Button>
      </div>

      <RichTextarea hl={hl("summary")} label="Summary" hint="2–4 sentences" rows={4} bullets={false} value={value.summary} onChange={text("summary")} />
    </FieldGrid>
  );
}
