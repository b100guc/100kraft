import { Component, type ComponentType, type ReactNode, useEffect, useRef, useState } from "react";
import tileCollectionsData from "@/data/tileCollections.generated.json";
import type { StoreImage } from "@/data/projects";
import type { Language } from "@/data/translations";
import { setGlaze } from "@/lib/glaze";
import { cn } from "@/lib/utils";
import { Picture } from "./Picture";
import type { GlazeFinishId, TableModelId } from "./tileVoxels";
import type { TileFurnitureCanvasProps } from "./TileFurnitureCanvas";
import { TILE_FINISHES, TILE_TABLES } from "./tileFurnitureMeta";

const tileCollections = tileCollectionsData as Record<
  "y-koleksiyon" | "h-koleksiyon",
  StoreImage[]
>;

const copy = {
  tr: {
    form: "Sehpa",
    glaze: "Karo rengi",
    open: "Katmanlarına ayır",
    close: "Geri topla",
    scene: "Döndürülebilen 3D sehpa modeli",
  },
  en: {
    form: "Table",
    glaze: "Tile colour",
    open: "Take it apart",
    close: "Put it back",
    scene: "3D table model you can turn",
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
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

let cachedCanvas: ComponentType<TileFurnitureCanvasProps> | null = null;

async function loadCanvas(): Promise<ComponentType<TileFurnitureCanvasProps>> {
  if (!cachedCanvas) {
    // One retry covers a chunk that was dropped by a flaky connection.
    const mod = await import("./TileFurnitureCanvas").catch(() => import("./TileFurnitureCanvas"));
    cachedCanvas = mod.default;
  }
  return cachedCanvas;
}

/**
 * The 3D table with its controls. "hero" fills its positioned parent and shows
 * both tables; "detail" is a square stage locked to one table.
 */
export function HeroTileStage({
  lang,
  lockedModel,
  variant = "hero",
  className,
}: {
  lang: Language;
  lockedModel?: TableModelId | undefined;
  variant?: "hero" | "detail" | undefined;
  className?: string | undefined;
}) {
  const t = copy[lang];
  const [chosen, setChosen] = useState<TableModelId>("y");
  const model = lockedModel ?? chosen;
  const [finish, setFinish] = useState<GlazeFinishId>(TILE_TABLES[model].defaultFinish);
  const picked = useRef(false);
  const [exploded, setExploded] = useState(false);

  const [CanvasComp, setCanvasComp] = useState<ComponentType<TileFurnitureCanvasProps> | null>(
    null,
  );
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  // The site wears whatever glaze the table on screen wears.
  useEffect(() => setGlaze(finish), [finish]);

  useEffect(() => {
    let cancelled = false;
    loadCanvas()
      .then((Comp) => {
        if (!cancelled) setCanvasComp(() => Comp);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    const io = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    if (stageRef.current) io.observe(stageRef.current);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const pickModel = (next: TableModelId) => {
    setChosen(next);
    setExploded(false);
    if (!picked.current) setFinish(TILE_TABLES[next].defaultFinish);
  };

  const meta = TILE_TABLES[model];
  const finishMeta = TILE_FINISHES.find((f) => f.id === finish) ?? TILE_FINISHES[0]!;
  const photo = (
    <Picture
      image={tileCollections[model === "y" ? "y-koleksiyon" : "h-koleksiyon"][0]!}
      alt={meta.name[lang]}
      sizes={variant === "hero" ? "(min-width: 1024px) 50vw, 100vw" : "100vw"}
      priority
      className={cn(
        "absolute",
        variant === "hero"
          ? "inset-x-0 top-[max(50%,22rem)] bottom-0 lg:top-16 lg:left-[58%]"
          : "inset-0",
      )}
    />
  );

  const controls = (
    <div className="pointer-events-auto flex flex-wrap items-end gap-x-6 gap-y-3 text-foreground">
      {!lockedModel && (
        <div role="group" aria-label={t.form} className="flex gap-1">
          {(["y", "h"] as const).map((id) => {
            const item = TILE_TABLES[id];
            const on = id === model;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => pickModel(id)}
                className={cn(
                  "rounded-md px-3 py-2 text-left text-sm leading-tight transition-colors",
                  on
                    ? "bg-foreground text-background"
                    : failed
                      ? "bg-white"
                      : "bg-white/35 hover:bg-white/70",
                )}
              >
                <span className="block font-semibold">{item.kind[lang]}</span>
                <span className="block tabular-nums">{item.dimensions}</span>
              </button>
            );
          })}
        </div>
      )}
      {/* A photo can't change colour or come apart. */}
      {!failed && (
        <>
          <div role="group" aria-label={t.glaze} className="flex items-center gap-3">
            <div className="flex gap-[3px] rounded-md bg-white p-[3px]">
              {TILE_FINISHES.map((item) => {
                const on = item.id === finish;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label[lang]}
                    aria-pressed={on}
                    onClick={() => {
                      picked.current = true;
                      setFinish(item.id);
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-sm transition-[filter] hover:brightness-115"
                    style={{ backgroundColor: item.tileHex }}
                  >
                    {on && <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-white" />}
                  </button>
                );
              })}
            </div>
            <span className="hidden w-20 text-sm font-semibold sm:block" aria-live="polite">
              {finishMeta.label[lang]}
            </span>
          </div>
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((v) => !v)}
            className="link py-2.5 text-sm font-semibold"
          >
            {exploded ? t.close : t.open}
          </button>
        </>
      )}
    </div>
  );

  return (
    <div
      ref={stageRef}
      className={cn(
        "bg-shade select-none",
        variant === "hero" ? "absolute inset-0" : "relative aspect-square overflow-hidden",
        className,
      )}
    >
      {failed && photo}
      {CanvasComp && !failed && (
        <div
          role="img"
          aria-label={`${t.scene}: ${meta.name[lang]}, ${finishMeta.label[lang]}`}
          className={cn(
            "absolute inset-0 transition-opacity duration-700",
            ready ? "opacity-100" : "opacity-0",
          )}
        >
          <CanvasErrorBoundary fallback={photo} onError={() => setFailed(true)}>
            <CanvasComp
              model={model}
              finish={finish}
              exploded={exploded}
              variant={variant}
              paused={!visible}
              onReady={() => setReady(true)}
              onWebGLError={() => setFailed(true)}
            />
          </CanvasErrorBoundary>
        </div>
      )}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-10",
          variant === "hero" ? "wrap pb-5 md:pb-8 lg:flex lg:justify-end" : "p-4",
        )}
      >
        {controls}
      </div>
    </div>
  );
}
