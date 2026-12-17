import { useEffect, useRef, useState } from "react";
import { reels, type Reel } from "@/data/reels";
import type { Language } from "@/data/translations";
import { cn } from "@/lib/utils";

const companionReels = reels.filter((r) => r.featured);

function CompanionReelCard({
  reel,
  index,
  lang,
  selected,
  onSelect,
}: {
  reel: Reel;
  index: number;
  lang: Language;
  selected: boolean;
  onSelect: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (hovered) {
      v.currentTime = 0;
      void v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [hovered]);

  return (
    <div
      className={cn(
        "group flex flex-col border bg-background/5 transition-colors duration-300",
        selected ? "border-accent" : "border-border hover:border-foreground/45",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        aria-label={reel.caption[lang]}
        aria-pressed={selected}
        className="relative aspect-[9/16] w-full cursor-pointer overflow-hidden bg-ink text-left"
      >
        <img
          src={`/reels/${reel.code}.webp`}
          alt={reel.caption[lang]}
          width={540}
          height={960}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        {hovered && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={`/reels/${reel.code}.mp4`}
            poster={`/reels/${reel.code}.webp`}
            muted
            loop
            playsInline
            preload="metadata"
          />
        )}
        <span
          aria-hidden
          className={cn(
            "spec absolute top-2.5 left-2.5 px-2 py-0.5 text-[0.6875rem] transition-colors",
            selected
              ? "bg-accent text-accent-foreground"
              : "bg-ink/75 text-foreground/85 backdrop-blur-sm",
          )}
        >
          0{index + 1}
        </span>
      </button>

      <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2.5">
        <button
          type="button"
          onClick={onSelect}
          className="cursor-pointer truncate text-left text-xs text-foreground/85 transition-colors hover:text-foreground"
        >
          {reel.caption[lang]}
        </button>
        <a
          href={reel.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${reel.caption[lang]} — Instagram`}
          className="spec shrink-0 text-xs text-muted-foreground transition-colors hover:text-accent"
        >
          ↗
        </a>
      </div>
    </div>
  );
}

/**
 * Workshop showcase: central iPhone frame looping studio & tile reels, flanked by
 * dedicated clickable reel cards for the two featured tile-furniture Instagram Reels.
 */
export function ReelPhone({ lang }: { lang: Language }) {
  const frame = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (visible && i === active && !reduced) {
        v.currentTime = 0;
        void v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [active, visible, reduced]);

  const next = () => setActive((i) => (i + 1) % reels.length);
  const current = reels[active]!;

  return (
    <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] lg:gap-10">
      <div className="flex flex-col items-center">
        <div
          ref={frame}
          className="relative h-[500px] w-[232px] shrink-0 rounded-[40px] bg-[#0b0a0a] p-[9px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-1 ring-white/15 sm:h-[560px] sm:w-[260px]"
        >
          <span
            aria-hidden
            className="absolute top-[16px] left-1/2 z-10 h-[20px] w-[80px] -translate-x-1/2 rounded-full bg-[#0b0a0a]"
          />
          <div className="relative h-full w-full overflow-hidden rounded-[31px] bg-ink">
            <div
              className="flex h-full w-full flex-col transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
              style={{ transform: `translateY(-${active * 100}%)` }}
            >
              {reels.map((reel, i) => (
                <video
                  key={reel.code}
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  className="h-full min-h-0 w-full shrink-0 object-cover"
                  src={visible || i === 0 ? `/reels/${reel.code}.mp4` : undefined}
                  poster={`/reels/${reel.code}.webp`}
                  muted
                  playsInline
                  preload={visible ? "metadata" : "none"}
                  controls={reduced}
                  onEnded={next}
                  aria-label={reel.caption[lang]}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          {reels.map((reel, i) => (
            <button
              key={reel.code}
              type="button"
              onClick={() => setActive(i)}
              aria-label={reel.caption[lang]}
              aria-current={i === active}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                i === active ? "w-7 bg-foreground" : "w-2.5 bg-foreground/25 hover:bg-foreground/50"
              }`}
            />
          ))}
        </div>
        <a
          href={current.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 text-[0.9375rem] text-muted-foreground underline decoration-foreground/20 underline-offset-4 hover:text-foreground"
        >
          {current.caption[lang]} ↗
        </a>
      </div>

      <div className="mx-auto grid w-full max-w-[420px] grid-cols-2 gap-3 sm:gap-4 md:mx-0 md:max-w-none">
        {companionReels.map((reel, idx) => {
          const reelIdx = reels.findIndex((r) => r.code === reel.code);
          return (
            <CompanionReelCard
              key={reel.code}
              reel={reel}
              index={idx}
              lang={lang}
              selected={reelIdx === active}
              onSelect={() => {
                if (reelIdx >= 0) setActive(reelIdx);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
