import { useEffect, useRef, useState } from "react";
import type { Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { Clip } from "./Clip";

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
    reel: "900 binden fazla izlenen videoyu Instagram’da açın",
  },
  en: { title: "How a table is made", reel: "Watch the reel, 900,000+ plays, on Instagram" },
};

/** The table's real production steps. Scrolling moves the bench; the names jump to a step. */
export function MakingOf({ lang }: { lang: Language }) {
  const ref = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const c = copy[lang];

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = Math.min(0.9999, Math.max(0, -rect.top / Math.max(travel, 1)));
      setIndex(Math.floor(p * steps.length));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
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
    window.scrollTo({ top: top + (travel * (i + 0.5)) / steps.length });
  };

  return (
    <section
      ref={ref}
      className="on-glaze relative"
      style={{ height: `${steps.length * 48 + 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="wrap grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-4 pt-20 pb-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:pt-24 lg:pb-12">
          <h2 className="title text-2xl lg:col-span-7 lg:text-[2rem]">{c.title}</h2>

          <div className="relative min-h-0 overflow-hidden rounded-md bg-tile lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
            {steps.map((s, i) => (
              <Clip
                key={s.clip}
                name={s.clip}
                label={s.name[lang]}
                active={i === index}
                className={cn(
                  "absolute inset-0 h-full w-full",
                  i === index ? "visible" : "invisible",
                )}
              />
            ))}
          </div>

          <div className="flex flex-col justify-end lg:col-span-7 lg:row-start-2">
            <ol className="flex flex-wrap gap-x-3 gap-y-0.5 lg:block">
              {steps.map((s, i) => (
                <li key={s.clip}>
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={i === index ? "step" : undefined}
                    className={cn(
                      "display py-0.5 text-left text-[1.05rem] tracking-[-0.02em] transition-colors duration-200 lg:py-0 lg:text-[min(5.4vw,8.4svh)] lg:tracking-[-0.04em]",
                      i === index ? "text-sun" : "text-white/70 hover:text-white",
                    )}
                  >
                    {s.name[lang]}
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-3 min-h-[5.5rem] text-lg leading-snug lg:mt-6 lg:min-h-[4.5rem] lg:text-xl">
              <p className="max-w-[34rem]">{steps[index]!.body[lang]}</p>
              {index === steps.length - 1 && (
                <a
                  href={REEL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link font-semibold"
                >
                  {c.reel}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
