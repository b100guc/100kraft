import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A short silent workshop clip from public/making. Loads and plays only while
 * on screen. With reduced motion the poster stays still. The poster waits until
 * the clip is a screen away.
 */
export function Clip({
  name,
  label,
  className,
}: {
  name: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={`/making/${name}.mp4`}
      poster={near ? `/making/${name}.webp` : undefined}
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
