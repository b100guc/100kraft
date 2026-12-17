import { Component, type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import tileCollectionsData from "@/data/tileCollections.generated.json";
import type { StoreImage } from "@/data/projects";
import { localePath, type Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { Arrow } from "./Button";
import { Picture } from "./Picture";
import type { GlazeFinishId, TableModelId } from "./tileGeometry";
import type { TileFurnitureCanvasProps } from "./TileFurnitureCanvas";
import { TILE_FINISHES, TILE_TABLES } from "./tileFurnitureMeta";

const tileCollections = tileCollectionsData as Record<
  "y-koleksiyon" | "h-koleksiyon",
  StoreImage[]
>;

const copy = {
  tr: {
    layers: "Katman görünümü",
    tileUnit: "10 × 10 cm karo",
  },
  en: {
    layers: "Exploded layers",
    tileUnit: "10 × 10 cm ceramic tile",
  },
};

function LayersIcon({ exploded }: { exploded: boolean }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className="h-4 w-4 overflow-visible" fill="none">
      <path
        d="M9 2.5 16 6l-7 3.5L2 6 9 2.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
        className={cn(
          "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          exploded && "-translate-y-1",
        )}
      />
      <path
        d="M2.5 9.2 9 12.5l6.5-3.3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.5 12.5 9 15.8l6.5-3.3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          exploded && "translate-y-1",
        )}
      />
    </svg>
  );
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; onError?: (() => void) | undefined; children: ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override componentDidCatch() {
    this.props.onError?.();
  }

  override render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export interface HeroTileStageProps {
  lang: Language;
  initialModel?: TableModelId | undefined;
  lockedModel?: TableModelId | undefined;
  variant?: "hero" | "detail" | undefined;
  className?: string | undefined;
}

let cachedCanvasComp: ComponentType<TileFurnitureCanvasProps> | null = null;
let canvasLoadPromise: Promise<ComponentType<TileFurnitureCanvasProps>> | null = null;

function loadTileCanvasModule(): Promise<ComponentType<TileFurnitureCanvasProps>> {
  if (cachedCanvasComp) return Promise.resolve(cachedCanvasComp);
  if (!canvasLoadPromise) {
    canvasLoadPromise = import("./TileFurnitureCanvas")
      .then((mod) => {
        cachedCanvasComp = mod.default;
        return mod.default;
      })
      .catch((err) => {
        canvasLoadPromise = null;
        throw err;
      });
  }
  return canvasLoadPromise;
}

export function HeroTileStage({
  lang,
  initialModel = "y",
  lockedModel,
  variant = "hero",
  className,
}: HeroTileStageProps) {
  const t = copy[lang];
  const activeInitial = lockedModel ?? initialModel;
  const [model, setModel] = useState<TableModelId>(activeInitial);
  const [finish, setFinish] = useState<GlazeFinishId>(TILE_TABLES[activeInitial].defaultFinish);
  const [exploded, setExploded] = useState(false);

  const [CanvasComp, setCanvasComp] = useState<ComponentType<TileFurnitureCanvasProps> | null>(
    () => cachedCanvasComp,
  );
  const [canvasReady, setCanvasReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [hasBox, setHasBox] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    if (!lockedModel) return;
    setModel(lockedModel);
    setFinish(TILE_TABLES[lockedModel].defaultFinish);
    setExploded(false);
  }, [lockedModel]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let cancelled = false;
    let requestedInEffect = false;

    const loadCanvas = (attempt = 0) => {
      if (cancelled) return;
      loadTileCanvasModule()
        .then((Comp) => {
          if (!cancelled) setCanvasComp(() => Comp);
        })
        .catch(() => {
          if (cancelled) return;
          if (attempt < 1) {
            window.setTimeout(() => loadCanvas(attempt + 1), 300);
          } else {
            setWebglFailed(true);
          }
        });
    };

    const ensureCanvasLoaded = () => {
      if (cancelled) return;
      const rect = el.getBoundingClientRect();
      const nonZero = rect.width >= 10 && rect.height >= 10;
      setHasBox(nonZero);
      if (!nonZero) {
        setCanvasReady(false);
        return;
      }
      if (!requestedInEffect && !import.meta.env.SSR) {
        requestedInEffect = true;
        loadCanvas();
      }
    };

    ensureCanvasLoaded();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => ensureCanvasLoaded()) : null;
    resizeObserver?.observe(el);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              const nonZero =
                entry.boundingClientRect.width >= 10 && entry.boundingClientRect.height >= 10;
              setHasBox(nonZero);
              setIsVisible(entry.isIntersecting && nonZero);
              if (nonZero) ensureCanvasLoaded();
            },
            { threshold: 0.05 },
          )
        : null;
    intersectionObserver?.observe(el);

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = Math.max(window.innerHeight, 1);
      const progress = Math.min(Math.max((vh * 0.25 - rect.top) / Math.max(rect.height, 1), 0), 1);
      scrollProgressRef.current = progress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentModel = lockedModel ?? model;
  const meta = TILE_TABLES[currentModel];
  const activeFinishMeta = TILE_FINISHES.find((f) => f.id === finish) ?? TILE_FINISHES[0]!;
  const poster = tileCollections[currentModel === "y" ? "y-koleksiyon" : "h-koleksiyon"][0]!;

  const handleModelSwitch = (nextModel: TableModelId) => {
    if (lockedModel || nextModel === model) return;
    setModel(nextModel);
    setFinish(TILE_TABLES[nextModel].defaultFinish);
    setExploded(false);
  };

  const fallbackPoster = (
    <Picture
      image={poster}
      alt={meta.name[lang]}
      sizes="(min-width: 1024px) 55vw, 100vw"
      priority
      className="h-full w-full"
    />
  );

  const renderDock = (compact: boolean) => (
    <div
      className={cn(
        "inline-flex max-w-full flex-wrap items-center justify-center gap-2 border border-foreground/10 bg-card/85 px-2.5 py-1.5 backdrop-blur-md shadow-[0_14px_40px_-22px_rgba(20,19,18,0.24)] sm:gap-2.5 sm:px-3 sm:py-2",
      )}
    >
      {!compact && (
        <>
          <div
            role="group"
            aria-label={lang === "tr" ? "Masa formu" : "Table form"}
            className="relative grid grid-cols-2 border border-border bg-background/80 p-0.5"
          >
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                currentModel === "h" ? "translate-x-full" : "translate-x-0",
              )}
            />
            {(["y", "h"] as const).map((id) => {
              const item = TILE_TABLES[id];
              const selected = id === currentModel;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={`${item.name[lang]} (${item.dimensions})`}
                  aria-pressed={selected}
                  onClick={() => handleModelSwitch(id)}
                  className={cn(
                    "spec relative z-10 cursor-pointer px-3 py-1 text-xs tracking-[0.06em] transition-colors duration-200",
                    selected ? "text-background" : "text-foreground/75 hover:text-foreground",
                  )}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
          <span aria-hidden className="h-4 w-px bg-border" />
        </>
      )}

      <div
        role="group"
        aria-label={lang === "tr" ? "Karo sırrı" : "Ceramic glaze"}
        className="flex items-center gap-2 px-0.5"
      >
        {TILE_FINISHES.map((item) => {
          const selected = item.id === finish;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label[lang]}
              aria-pressed={selected}
              onClick={() => setFinish(item.id)}
              className={cn(
                "relative h-5 w-5 cursor-pointer transition-transform duration-200 sm:h-5.5 sm:w-5.5",
                selected
                  ? "scale-110 ring-1 ring-foreground ring-offset-2 ring-offset-card"
                  : "opacity-85 hover:scale-105 hover:opacity-100",
              )}
              style={{
                backgroundColor: item.tileHex,
                boxShadow: `inset 0 0 0 2px ${item.groutHex}`,
              }}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)",
                }}
              />
            </button>
          );
        })}
        <span className="spec hidden pl-1 text-xs text-foreground/85 sm:inline">
          {activeFinishMeta.label[lang]}
        </span>
      </div>

      <span aria-hidden className="h-4 w-px bg-border" />

      <button
        type="button"
        aria-label={t.layers}
        aria-pressed={exploded}
        title={t.layers}
        onClick={() => setExploded((v) => !v)}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center justify-center px-2 transition-colors",
          exploded
            ? "bg-foreground text-background"
            : "text-foreground/75 hover:bg-foreground/5 hover:text-foreground",
        )}
      >
        <LayersIcon exploded={exploded} />
      </button>

      {!compact && (
        <>
          <span aria-hidden className="hidden h-4 w-px bg-border sm:block" />
          <Link
            to={localePath(lang, `/work/${meta.slug}`)}
            className="spec group/lnk inline-flex w-full items-center justify-center gap-1.5 border-t border-border/60 pt-1.5 pb-0.5 text-xs text-foreground transition-colors hover:text-accent sm:w-auto sm:border-t-0 sm:px-1.5 sm:py-1"
          >
            <span>{meta.name[lang]}</span>
            <Arrow className="h-3.5 w-3.5 transition-transform duration-200 group-hover/lnk:translate-x-0.5" />
          </Link>
        </>
      )}
    </div>
  );

  const stageCanvas = (
    <div
      className={cn(
        "relative w-full select-none",
        variant === "hero" ? "h-[330px] sm:h-[420px] lg:h-[500px]" : "aspect-square bg-[#eae5de]",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 54%, rgba(224,218,210,0.72) 0%, rgba(241,238,234,0) 76%)",
        }}
      />

      {webglFailed && <div className="absolute inset-0 overflow-hidden">{fallbackPoster}</div>}

      {hasBox && CanvasComp && !webglFailed && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-300",
            canvasReady ? "opacity-100" : "opacity-0",
          )}
        >
          <CanvasErrorBoundary fallback={fallbackPoster} onError={() => setWebglFailed(true)}>
            <CanvasComp
              model={currentModel}
              finish={finish}
              exploded={exploded}
              paused={!isVisible}
              scrollProgressRef={scrollProgressRef}
              onReady={() => setCanvasReady(true)}
              onWebGLError={() => setWebglFailed(true)}
            />
          </CanvasErrorBoundary>
        </div>
      )}
    </div>
  );

  if (variant === "detail") {
    return (
      <div
        ref={containerRef}
        className={cn("relative border border-border bg-[#eae5de]", className)}
      >
        {stageCanvas}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-3">
          <div className="pointer-events-auto">{renderDock(true)}</div>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn("relative flex flex-col items-center", className)}>
      {stageCanvas}
      <div className="relative z-10 -mt-3 flex flex-col items-center gap-2.5 sm:-mt-5">
        {renderDock(false)}
        <p className="spec text-center text-[0.6875rem] tracking-[0.02em] text-muted-foreground sm:text-xs">
          {meta.name[lang]} · {meta.dimensions} · {t.tileUnit}
        </p>
      </div>
    </div>
  );
}
