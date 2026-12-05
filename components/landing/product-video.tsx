"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

/** The 20-second tour: plays muted on a loop, unless the visitor prefers less motion. */
export function ProductVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <figure className="group/video relative overflow-hidden rounded-xl bg-[#111114] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-24px_rgb(15_23_42/0.45)] ring-1 ring-black/10">
      <video
        ref={ref}
        className="block aspect-video w-full"
        src="/brag.mp4"
        poster="/brag.jpg"
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        aria-label="A 20-second tour of Resume Studio: typing on the page, switching templates, review checks and the PDF"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end gap-1.5 p-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause video" : "Play video"}
          className="pointer-events-auto grid size-9 place-items-center rounded-full bg-[#111114]/80 text-white outline-none backdrop-blur-sm hover:bg-[#111114] focus-visible:ring-3 focus-visible:ring-teal-300"
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setMuted((m) => !m);
            if (ref.current?.paused) ref.current.play().catch(() => {});
          }}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          className="pointer-events-auto grid size-9 place-items-center rounded-full bg-[#111114]/80 text-white outline-none backdrop-blur-sm hover:bg-[#111114] focus-visible:ring-3 focus-visible:ring-teal-300"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      </div>
    </figure>
  );
}
