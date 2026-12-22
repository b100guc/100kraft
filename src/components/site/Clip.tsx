import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A short silent workshop clip from public/making. Loads and plays only while
 * `active` (or, without that prop, while on screen). With reduced motion the
 * poster stays still. `once` plays slowly from the start and rests on the last
 * frame, for clips too short to loop without a visible jump.
 */
export function Clip({
  name,
  label,
  active,
  once = false,
  className,
}: {
  name: string;
  label: string;
  active?: boolean;
  once?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = (on: boolean) => {
      if (on) {
        if (once) {
          el.currentTime = 0;
          el.playbackRate = 0.7;
        }
        void el.play().catch(() => {});
      } else el.pause();
    };
    if (active === false) {
      play(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => play(Boolean(entry?.isIntersecting)), {
      threshold: 0.15,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [active, once]);

  return (
    <video
      ref={ref}
      src={`/making/${name}.mp4`}
      poster={`/making/${name}.webp`}
      aria-label={label}
      width={540}
      height={960}
      muted
      loop={!once}
      playsInline
      preload="none"
      className={cn("block object-cover", className)}
    />
  );
}
