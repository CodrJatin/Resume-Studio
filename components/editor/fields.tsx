"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  wide?: boolean;
  type?: string;
  className?: string;
  /** Highlight key for the matching element on the page, e.g. "field:email". */
  hl?: string;
  autoComplete?: string;
  /** Suggestions shown as the user types. */
  suggestions?: string[];
}

/** Label + input pair used across the editor. */
export function Field({ label, value, onChange, placeholder, hint, multiline, rows = 4, wide, type = "text", className, hl, autoComplete, suggestions }: FieldProps) {
  const id = useId();
  const listId = suggestions ? `${id}-list` : undefined;
  return (
    <div data-hl={hl} className={cn("flex flex-col gap-1.5", wide && "sm:col-span-2", className)}>
      <Label htmlFor={id} className="text-[13px] font-medium">
        {label}
        {hint && <span className="font-normal text-muted-foreground">· {hint}</span>}
      </Label>
      {multiline ? (
        <Textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-0 resize-y leading-relaxed"
        />
      ) : (
        <Input id={id} type={type} value={value} placeholder={placeholder} autoComplete={autoComplete ?? "off"} list={listId} onChange={(e) => onChange(e.target.value)} />
      )}
      {suggestions && (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      )}
    </div>
  );
}

export function FieldGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}>{children}</div>;
}
