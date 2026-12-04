"use client";

import { useRef } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Centre-crop to a square and shrink, so the photo stays small in storage and in the PDF. */
async function toSquareJpeg(file: File, size = 320): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function PhotoField({ value, onChange, note, muted }: { value?: string; onChange: (v: string | undefined) => void; note?: string; muted?: boolean }) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <div data-hl="field:photo" className={cn("flex items-center gap-3 sm:col-span-2", muted && "[&>button]:opacity-50 [&>div>p:first-child]:text-muted-foreground")}>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="group relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-dashed bg-muted/50 text-muted-foreground outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={value ? "Change photo" : "Add a photo"}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- local data: URL
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-5" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium">Photo</p>
        <p className="text-xs text-muted-foreground">{note ?? "Optional. Shown by templates that have room for one."}</p>
      </div>
      {value && (
        <Button type="button" variant="ghost" size="icon-sm" onClick={() => onChange(undefined)} aria-label="Remove photo" className="text-muted-foreground hover:text-destructive">
          <Trash2 />
        </Button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            onChange(await toSquareJpeg(file));
          } catch {
            toast.error("That image couldn't be read. Try a JPG or PNG.");
          }
        }}
      />
    </div>
  );
}
