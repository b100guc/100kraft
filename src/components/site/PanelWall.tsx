import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { collectionPrice, formatPrice, getProjectBySlug } from "@/data/projects";
import { localePath, whatsappLink, type Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./Button";
import { h2Class } from "./Sections";

const COLOURS = [
  { id: "mavi", tr: "mavi", en: "blue" },
  { id: "yesil", tr: "yeşil", en: "green" },
  { id: "gri", tr: "gri", en: "grey" },
  { id: "kirmizi", tr: "kırmızı", en: "red" },
] as const;

/** A composed start: greys and greens drifting into blue, with one red. */
const START = [2, 2, 1, 0, 0, 0, 1, 2, 2, 1, 0, 0, 3, 0, 1, 1, 1, 0, 0, 0, 1, 1, 2, 2];

const copy = {
  tr: {
    title: "Duvarınızı kendiniz dizin.",
    lead: "Wall Decor panelleri de sehpaların karoları gibi 10 × 10 cm. Bir renk seçin, panellere dokunarak yerleştirin.",
    paint: "Panel rengi",
    shuffle: "Karıştır",
    send: "Bu duvarı WhatsApp’tan gönder",
    detail: "Wall Decor’u incele",
    from: (p: string) => `Tek panel ${p}`,
    message: (n: string) => `Merhaba, Wall Decor panellerinden şöyle bir duvar istiyorum: ${n}.`,
    panel: "Panel",
  },
  en: {
    title: "Lay out your own wall.",
    lead: "Wall Decor panels are 10 × 10 cm, like the tiles on the tables. Pick a colour and tap the panels to place it.",
    paint: "Panel colour",
    shuffle: "Shuffle",
    send: "Send this wall on WhatsApp",
    detail: "See Wall Decor",
    from: (p: string) => `Single panel ${p}`,
    message: (n: string) => `Hi, I'd like a wall of Wall Decor panels like this: ${n}.`,
    panel: "Panel",
  },
};

export function PanelWall({ lang }: { lang: Language }) {
  const c = copy[lang];
  const [wall, setWall] = useState<number[]>(START);
  const [brush, setBrush] = useState(3);
  const painting = useRef(false);
  const project = getProjectBySlug("wall-decor-series")!;
  const price = collectionPrice(project);

  const paint = (i: number) =>
    setWall((w) => (w[i] === brush ? w : w.map((v, k) => (k === i ? brush : v))));

  const counts = COLOURS.map((col, k) => ({ col, n: wall.filter((v) => v === k).length }))
    .filter(({ n }) => n > 0)
    .map(({ col, n }) => `${n} ${col[lang]}`)
    .join(", ");

  return (
    <section className="py-20 md:py-28">
      <div className="wrap grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 className={cn(h2Class, "max-w-[14ch] lg:col-span-7")}>{c.title}</h2>
        <p className="max-w-[34rem] text-lg leading-snug md:text-xl lg:col-span-5">{c.lead}</p>
      </div>

      <div
        className="mt-10 grid touch-pan-y grid-cols-4 gap-[3px] select-none md:mt-14 md:grid-cols-8"
        onPointerDown={() => (painting.current = true)}
        onPointerUp={() => (painting.current = false)}
        onPointerLeave={() => (painting.current = false)}
        onPointerCancel={() => (painting.current = false)}
      >
        {wall.map((v, i) => {
          const colour = COLOURS[v]!;
          return (
            <button
              key={i}
              type="button"
              aria-label={`${c.panel} ${i + 1}, ${colour[lang]}`}
              onPointerDown={(e) => e.currentTarget.releasePointerCapture?.(e.pointerId)}
              onPointerEnter={() => painting.current && paint(i)}
              onClick={() => paint(i)}
              className="aspect-square overflow-hidden"
            >
              <picture key={v}>
                <source type="image/avif" srcSet={`/panels/${colour.id}.avif`} />
                <img
                  src={`/panels/${colour.id}.webp`}
                  alt=""
                  width={400}
                  height={400}
                  loading="lazy"
                  draggable={false}
                  className="settle h-full w-full object-cover"
                />
              </picture>
            </button>
          );
        })}
      </div>

      <div className="wrap mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
        <div role="group" aria-label={c.paint} className="flex items-center gap-1.5">
          {COLOURS.map((col, k) => (
            <button
              key={col.id}
              type="button"
              aria-label={col[lang]}
              aria-pressed={brush === k}
              onClick={() => setBrush(k)}
              className={cn(
                "h-12 w-12 overflow-hidden rounded-sm transition-shadow",
                brush === k && "shadow-[0_0_0_3px_var(--background),0_0_0_6px_var(--foreground)]",
              )}
              style={{ background: `url(/panels/${col.id}.webp) center/cover` }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setWall((w) => w.map(() => Math.floor(Math.random() * COLOURS.length)))}
          className="link font-semibold"
        >
          {c.shuffle}
        </button>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:ml-auto">
          {price != null && <span className="tabular-nums">{c.from(formatPrice(price))}</span>}
          <Link to={localePath(lang, "/work/wall-decor-series")} className="link font-semibold">
            {c.detail}
          </Link>
          <ButtonLink href={whatsappLink(c.message(counts))}>{c.send}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
