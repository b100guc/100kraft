import { useEffect, useRef, useState } from "react";
import type { Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { Clip } from "./Clip";
import { isSolid, TABLE_GRID } from "./tileVoxels";

const REEL = "https://www.instagram.com/reel/Dg-jd9RIoS7/";

const steps: { clip: string; name: Record<Language, string>; body: Record<Language, string> }[] = [
  {
    clip: "cizim",
    name: { tr: "Çizim", en: "Drawing" },
    body: {
      tr: "Sehpa önce ekranda karolara bölünüyor. Her ölçü 10 santimin katı, kesik karo çıkmıyor.",
      en: "The table is divided into tiles on screen first. Every size is a multiple of 10 cm, so no tile is ever cut.",
    },
  },
  {
    clip: "maket",
    name: { tr: "Maket", en: "Model" },
    body: {
      tr: "Avuç içi kadar bir maket yapıp oranlarına bakıyoruz.",
      en: "We make one the size of a palm and check the proportions.",
    },
  },
  {
    clip: "kesim",
    name: { tr: "Kesim", en: "Cutting" },
    body: {
      tr: "Gövdenin parçaları MDF’den CNC tezgâhında kesiliyor.",
      en: "The parts of the body are cut from MDF on the CNC.",
    },
  },
  {
    clip: "govde",
    name: { tr: "Gövde", en: "Body" },
    body: {
      tr: "Parçalar birleşiyor. Kitap cebi ve raf boşluğu burada ortaya çıkıyor.",
      en: "The parts come together. The book pocket and the shelf appear here.",
    },
  },
  {
    clip: "karo",
    name: { tr: "Karo", en: "Tiling" },
    body: {
      tr: "Karoları tek tek, elle yapıştırıyoruz. İç yüzeyler de dahil.",
      en: "We set the tiles by hand, one at a time, inside faces included.",
    },
  },
  {
    clip: "derz",
    name: { tr: "Derz", en: "Grout" },
    body: {
      tr: "Seçtiğiniz renkteki derz, karoların arasına dolduruluyor.",
      en: "Grout in the colour you chose is worked in between the tiles.",
    },
  },
  {
    clip: "temizlik",
    name: { tr: "Temizlik", en: "Cleaning" },
    body: {
      tr: "Fazla derz süngerle alınıyor, sır ilk defa parlıyor.",
      en: "A sponge takes off the excess and the glaze shines for the first time.",
    },
  },
  {
    clip: "evde",
    name: { tr: "Evinizde", en: "At home" },
    body: {
      tr: "Kitabınız cebinde, kahveniz üstünde.",
      en: "Your book in its pocket, your coffee on top.",
    },
  },
];

const copy = {
  tr: {
    title: "Bir sehpa nasıl yapılıyor?",
    reel: "Videonun tamamı Instagram’da",
  },
  en: { title: "How a table is made", reel: "Watch the whole reel on Instagram" },
};

const N = steps.length;
/** Share of a step spent wiping the next clip over it. */
const WIPE = 0.4;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Front tiles of the Y table from the floor up, in the order they get laid. */
const [NX, NY, NZ] = TABLE_GRID.y;
const TILES = Array.from({ length: NX * NY }, (_, i) => {
  const x = i % NX;
  const y = Math.floor(i / NX);
  return { x, y, front: isSolid.y(x, y, NZ - 1) };
});
const U = 40;

/** The table's front view, laid tile by tile as the section scrolls. */
function TileProgress({ laid, className }: { laid: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${NX * U} ${NY * U}`} aria-hidden className={className}>
      {TILES.map((t, i) => (
        <rect
          key={i}
          x={t.x * U + 1.5}
          y={(NY - 1 - t.y) * U + 1.5}
          width={U - 3}
          height={U - 3}
          rx={1.5}
          fill="currentColor"
          className="transition-opacity duration-300"
          opacity={i < laid ? (t.front ? 1 : 0.42) : 0.14}
        />
      ))}
    </svg>
  );
}

/**
 * The table's real production steps. Scroll drives everything: each clip wipes
 * over the last one, and the table in the drawing is laid tile by tile.
 */
export function MakingOf({ lang }: { lang: Language }) {
  const ref = useRef<HTMLElement>(null);
  const clips = useRef<(HTMLDivElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [laid, setLaid] = useState(0);
  /** The other steps' stills load once the page starts moving, not along with the hero. */
  const [moved, setMoved] = useState(false);
  const c = copy[lang];

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let shown = -1;
    let last = 0;

    const target = () => {
      const el = ref.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      return clamp(-rect.top / Math.max(rect.height - window.innerHeight, 1)) * N;
    };
    const draw = (pos: number) => {
      clips.current.forEach((el, i) => {
        if (!el) return;
        const raw = i === 0 ? 1 : clamp((pos - i + WIPE) / WIPE);
        const open = still ? Math.round(raw) : raw;
        const covered = still ? 0 : clamp((pos - i - 1 + WIPE) / WIPE);
        el.style.clipPath = `inset(${(1 - open) * 100}% 0 0 0)`;
        el.style.transform = `translateY(${covered * -8}%)`;
        el.style.visibility = open > 0 && covered < 1 ? "visible" : "hidden";
      });
      setIndex(Math.min(N - 1, Math.floor(pos + WIPE / 2)));
      setLaid(Math.round(clamp(pos / (N - 0.6)) * TILES.length));
    };
    // Follow the scroll with a little weight, so a mouse wheel doesn't make the wipe jump.
    // Timed rather than counted in frames, so a slow phone keeps up.
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? now - last : 16;
      const to = target();
      const next = still || shown < 0 ? to : shown + (to - shown) * (1 - Math.exp(-dt / 80));
      shown = Math.abs(to - next) < 0.002 ? to : next;
      draw(shown);
      last = shown === to ? 0 : now;
      if (shown !== to) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      setMoved(true);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick(0);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * (i + 0.3)) / N });
  };

  return (
    <section ref={ref} className="on-glaze relative" style={{ height: `${N * 60 + 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden pt-16">
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] lg:wrap lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-14">
          <h2 className="title px-5 py-4 text-xl md:px-10 lg:display lg:px-0 lg:pt-12 lg:pb-0 lg:text-[clamp(2rem,3.4vw,3.5rem)]">
            {c.title}
          </h2>

          <div className="relative min-h-0 overflow-hidden bg-tile lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-[9/16] lg:h-full">
            {steps.map((s, i) => (
              <div
                key={s.clip}
                ref={(el) => {
                  clips.current[i] = el;
                }}
                className="absolute inset-0"
                style={i === 0 ? undefined : { visibility: "hidden" }}
              >
                <Clip
                  name={s.clip}
                  label={s.name[lang]}
                  active={i === index}
                  once
                  poster={i === 0 || moved}
                  className="h-full w-full"
                />
              </div>
            ))}
          </div>

          <div className="flex items-end justify-between gap-6 px-5 pt-5 pb-7 md:px-10 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:flex-col lg:items-start lg:justify-between lg:px-0 lg:pt-12 lg:pb-12">
            <ol className="grid min-w-0 flex-1 lg:w-full lg:flex-none">
              {steps.map((s, i) => (
                <li
                  key={s.clip}
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,translate]",
                    i === index
                      ? "opacity-100 delay-75 duration-200"
                      : cn(
                          "pointer-events-none opacity-0 duration-75",
                          i < index ? "-translate-y-4" : "translate-y-4",
                        ),
                  )}
                >
                  <h3 className="display text-[2.1rem] lg:text-[clamp(2.5rem,4.6vw,5rem)]">
                    {s.name[lang]}
                  </h3>
                  <p className="mt-2 max-w-[24rem] leading-snug lg:mt-5 lg:text-xl">
                    {s.body[lang]}
                  </p>
                  {i === N - 1 && (
                    <a
                      href={REEL}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={i === index ? undefined : -1}
                      className="link mt-2 inline-block font-semibold lg:mt-4 lg:text-lg"
                    >
                      {c.reel}
                    </a>
                  )}
                </li>
              ))}
            </ol>
            <TileProgress laid={laid} className="w-14 shrink-0 lg:hidden" />
            <ul className="hidden lg:block">
              {steps.map((s, i) => (
                <li key={s.clip}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === index ? "step" : undefined}
                    className={cn(
                      "py-1 text-lg leading-tight transition-colors duration-200",
                      i === index ? "font-semibold text-sun" : "text-white/75 hover:text-white",
                    )}
                  >
                    {s.name[lang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden min-h-0 flex-col justify-end pb-12 lg:flex">
            <TileProgress laid={laid} className="max-h-[42svh] w-[min(62%,15rem)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
