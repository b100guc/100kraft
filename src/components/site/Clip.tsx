import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A short silent workshop clip from public/making. Loads and plays only while
 * `active` (or, without that prop, while on screen). With reduced motion the
 * poster stays still.
 */
export function Clip({
  name,
  label,
  active,
  className,
}: {
  name: string;
  label: string;
  active?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = (on: boolean) => {
      if (on) void el.play().catch(() => {});
      else el.pause();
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
  }, [active]);

  return (
    <video
      ref={ref}
      src={`/making/${name}.mp4`}
      poster={`/making/${name}.webp`}
      aria-label={label}
      width={540}
      height={960}
      muted
      loop
      playsInline
      preload="none"
      className={cn("block object-cover", className)}
    />
  );
}
