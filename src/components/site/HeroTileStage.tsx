import { Component, type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import tileCollectionsData from "@/data/tileCollections.generated.json";
import type { StoreImage } from "@/data/projects";
import { localePath, type Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { Arrow, ArrowUpRight } from "./Button";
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
    interactiveLabel: "İnteraktif 3D Nesne",
    dragHint: "Sürükle · Döndür",
    explodedHint: "MDF · Epoksi Derz · 10×10 Karo",
    modelLabel: "Model",
    surfaceLabel: "Karo ve Derz",
    structureLabel: "Kesit",
    explodeOff: "Patlatılmış görünüm",
    explodeOn: "Bütün görünüm",
    explodeMeta: "MDF + derz + karo katmanları",
    inspect: "Koleksiyonu incele",
    openDiy: "Kendin Yap 3D Stüdyo",
  },
  en: {
    interactiveLabel: "Interactive 3D Object",
    dragHint: "Drag · Orbit",
    explodedHint: "MDF · Epoxy Grout · 10×10 Tile",
    modelLabel: "Form",
    surfaceLabel: "Tile & Grout",
    structureLabel: "Explode",
    explodeOff: "Exploded view",
    explodeOn: "Assembled view",
    explodeMeta: "MDF + grout + glazed tile layers",
    inspect: "Explore collection",
    openDiy: "Open 3D Configurator",
  },
};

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

  const posterElement = (
    <Picture
      image={poster}
      alt={meta.name[lang]}
      sizes={
        variant === "hero" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 56vw, 100vw"
      }
      priority
      className="h-full w-full"
    />
  );

  const stageHeader = (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border bg-background px-4 py-2.5">
      <span className="spec text-[0.6875rem] uppercase tracking-[0.14em] text-foreground/85">
        {meta.code} / {meta.name[lang]} · {meta.dimensions}
      </span>
      <span className="spec text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
        {t.dragHint}
      </span>
    </div>
  );

  const stageViewport = (
    <div
      className={cn(
        "relative overflow-hidden bg-tile select-none",
        variant === "hero"
          ? "aspect-[4/3] sm:aspect-[16/10] lg:flex-1 lg:aspect-auto lg:min-h-[480px]"
          : "aspect-square",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500",
          canvasReady && !webglFailed ? "pointer-events-none opacity-0" : "opacity-100",
        )}
      >
        {posterElement}
      </div>

      {hasBox && CanvasComp && !webglFailed && (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500",
            canvasReady ? "opacity-100" : "opacity-0",
          )}
        >
          <CanvasErrorBoundary fallback={posterElement} onError={() => setWebglFailed(true)}>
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

      {exploded && (
        <div className="pointer-events-none absolute bottom-3 left-4 border border-border bg-background/90 px-2.5 py-1">
          <span className="spec text-[0.6875rem] uppercase tracking-[0.12em] text-foreground">
            {t.explodedHint}
          </span>
        </div>
      )}
    </div>
  );

  if (variant === "detail") {
    return (
      <div ref={containerRef} className={cn("border border-border bg-background", className)}>
        {stageHeader}
        {stageViewport}
        <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow">{t.surfaceLabel}</span>
            <div className="flex items-center gap-1.5">
              {TILE_FINISHES.map((item) => {
                const active = item.id === finish;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label[lang]}
                    aria-pressed={active}
                    onClick={() => setFinish(item.id)}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center border transition-colors cursor-pointer",
                      active
                        ? "border-foreground bg-foreground/5"
                        : "border-border hover:border-foreground/50",
                    )}
                  >
                    <span
                      className="h-5 w-5 border border-black/10"
                      style={{
                        backgroundColor: item.tileHex,
                        boxShadow: `inset 0 0 0 2px ${item.groutHex}`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
            <span className="spec text-xs text-muted-foreground">
              {activeFinishMeta.label[lang]}
            </span>
          </div>
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((v) => !v)}
            className={cn(
              "spec cursor-pointer border px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors",
              exploded
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-foreground hover:border-foreground",
            )}
          >
            {exploded ? t.explodeOn : t.explodeOff}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("grid border border-border bg-background lg:grid-cols-12", className)}
    >
      <div className="flex flex-col lg:col-span-8">
        {stageHeader}
        {stageViewport}
      </div>

      <div className="flex flex-col justify-between border-t border-border bg-background lg:col-span-4 lg:border-t-0 lg:border-l">
        <div>
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <span className="eyebrow !text-accent">{t.interactiveLabel}</span>
            <span className="spec text-[0.6875rem] uppercase tracking-[0.12em] text-muted-foreground">
              {meta.tileModule}
            </span>
          </div>

          <div className="border-b border-border p-5">
            <p className="eyebrow">{t.modelLabel}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(["y", "h"] as const).map((id) => {
                const item = TILE_TABLES[id];
                const selected = id === currentModel;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleModelSwitch(id)}
                    className={cn(
                      "cursor-pointer border p-3 text-left transition-colors",
                      selected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50",
                    )}
                  >
                    <span
                      className={cn(
                        "spec block text-[0.6875rem] tracking-[0.12em]",
                        selected ? "text-background/70" : "text-muted-foreground",
                      )}
                    >
                      {item.code}
                    </span>
                    <span className="display mt-1 block text-xl">{item.name[lang]}</span>
                    <span
                      className={cn(
                        "spec mt-1 block text-[0.6875rem]",
                        selected ? "text-background/75" : "text-muted-foreground",
                      )}
                    >
                      {item.dimensions}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{meta.subtitle[lang]}</p>
          </div>

          <div className="border-b border-border p-5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="eyebrow">{t.surfaceLabel}</p>
              <span className="spec text-xs text-foreground">{activeFinishMeta.label[lang]}</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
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
                      "flex h-11 cursor-pointer items-center justify-center border transition-colors",
                      selected
                        ? "border-foreground bg-foreground/5"
                        : "border-border hover:border-foreground/50",
                    )}
                  >
                    <span
                      className="h-6 w-6 border border-black/10"
                      style={{
                        backgroundColor: item.tileHex,
                        boxShadow: `inset 0 0 0 2.5px ${item.groutHex}`,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-b border-border p-5 lg:border-b-0">
            <button
              type="button"
              aria-pressed={exploded}
              onClick={() => setExploded((v) => !v)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors",
                exploded
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-foreground hover:border-foreground",
              )}
            >
              <span>
                <span className="spec block text-xs uppercase tracking-[0.12em]">
                  {exploded ? t.explodeOn : t.explodeOff}
                </span>
                <span
                  className={cn(
                    "mt-0.5 block text-xs",
                    exploded ? "text-background/75" : "text-muted-foreground",
                  )}
                >
                  {t.explodeMeta}
                </span>
              </span>
              <span className="spec text-sm">{exploded ? "−" : "+"}</span>
            </button>
          </div>
        </div>

        <div className="grid gap-2 border-t border-border p-5">
          <Link
            to={localePath(lang, `/work/${meta.slug}`)}
            className="group/lnk flex items-center justify-between bg-foreground px-4 py-3 text-sm font-medium text-background transition-colors hover:bg-accent"
          >
            <span>{t.inspect}</span>
            <Arrow className="h-4 w-4 transition-transform group-hover/lnk:translate-x-1" />
          </Link>
          <Link
            to="/kendin-yap"
            className="flex items-center justify-between border border-border px-4 py-2.5 text-sm text-foreground transition-colors hover:border-foreground"
          >
            <span>{t.openDiy}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
          </Link>
        </div>
      </div>
    </div>
  );
}
