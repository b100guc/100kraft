import { Link } from "@tanstack/react-router";
import { getProjectBySlug, type ProjectItem } from "@/data/projects";
import { services } from "@/data/services";
import { localePath, siteContent, whatsappLink, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/site/Button";
import { Clip } from "@/components/site/Clip";
import { Elevation } from "@/components/site/Elevation";
import { HeroTileStage } from "@/components/site/HeroTileStage";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { MakingOf } from "@/components/site/MakingOf";
import { PanelWall } from "@/components/site/PanelWall";
import { Picture } from "@/components/site/Picture";
import { priceLine } from "@/components/site/ProjectCard";
import { h2Class } from "@/components/site/Sections";
import { TILE_TABLES } from "@/components/site/tileFurnitureMeta";

export function HomePage({ lang }: { lang: Language }) {
  return (
    <SiteLayout lang={lang}>
      <Hero lang={lang} />
      <MakingOf lang={lang} />
      <Tables lang={lang} />
      <PanelWall lang={lang} />
      <Busts lang={lang} />
      <YourPart lang={lang} />
      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}

function Hero({ lang }: { lang: Language }) {
  const t = siteContent[lang].hero;
  return (
    <section className="relative h-svh min-h-[640px] overflow-hidden bg-shade lg:min-h-[600px]">
      <HeroTileStage lang={lang} />
      <div className="wrap pointer-events-none relative z-10 flex h-full flex-col pt-20 lg:justify-end lg:pb-8">
        <h1 className="display max-w-[11ch] text-[clamp(2.15rem,9.6vw,4rem)] lg:text-[min(5.7vw,10.5svh)]">
          {t.title}
        </h1>
        <p className="mt-3 max-w-[27rem] leading-snug sm:text-lg lg:mt-6 lg:text-xl">{t.lead}</p>
        <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 self-start lg:mt-7">
          <ButtonLink
            href="/kendin-yap"
            onClick={() => trackEvent({ name: "configurator_click", location: "hero" })}
          >
            {t.cta}
          </ButtonLink>
          <a
            href={whatsappLink(t.whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="link py-2 font-semibold"
          >
            {t.secondary}
          </a>
        </div>
      </div>
    </section>
  );
}

const tableCopy = {
  tr: {
    y: "Önündeki dar cep kitabınız, altındaki boşluk dergileriniz için. Koltuğun ya da yatağın yanına.",
    h: "Üst tabla ile kaide arasındaki boşluk dört yandan raf olarak kullanılıyor. Tablası sekize sekiz karo.",
    look: "Yakından bak",
    make: "Kendin tasarla",
    price: "Fiyat al",
  },
  en: {
    y: "The narrow pocket in front holds your book, the gap below takes the magazines. For beside a sofa or a bed.",
    h: "The gap between top and base works as a shelf on all four sides. The top is eight tiles by eight.",
    look: "Look closer",
    make: "Design your own",
    price: "Ask for a price",
  },
};

function TableField({
  project,
  lang,
  model,
  className,
}: {
  project: ProjectItem;
  lang: Language;
  model: "y" | "h";
  className: string;
}) {
  const c = tableCopy[lang];
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-8 p-5 md:aspect-square md:p-8 lg:p-12",
        className,
      )}
    >
      <div>
        <h2 className="display text-[clamp(1.9rem,4vw,3.75rem)]">
          {TILE_TABLES[model].kind[lang]} {model.toUpperCase()}
        </h2>
        <p className="mt-3 max-w-[26rem] text-lg leading-snug lg:mt-5 lg:text-xl">{c[model]}</p>
      </div>
      <Elevation model={model} lang={lang} className="w-[88%] max-w-[26rem] md:w-[62%]" />
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-lg font-semibold">
        <Link
          to={localePath(lang, `/work/${project.slug}`)}
          onClick={() =>
            trackEvent({ name: "project_view", slug: project.slug, projectName: project.name })
          }
          className="link"
        >
          {c.look}
        </Link>
        <Link
          to="/kendin-yap"
          className="link"
          onClick={() =>
            trackEvent({ name: "configurator_click", location: `home_${project.slug}` })
          }
        >
          {c.make}
        </Link>
        {project.customOrder && (
          <a
            href={whatsappLink(project.customOrder.whatsappText[lang])}
            target="_blank"
            rel="noopener noreferrer"
            className="link"
          >
            {c.price}
          </a>
        )}
      </div>
    </div>
  );
}

/** Four tiles, grouted: a photo and its glaze, then the other way round. */
function Tables({ lang }: { lang: Language }) {
  const y = getProjectBySlug("y-koleksiyon")!;
  const h = getProjectBySlug("h-koleksiyon")!;
  const photo = (project: ProjectItem, image = project.cover, className = "") => (
    <Picture
      image={image}
      alt={image.alt[lang]}
      sizes="(min-width: 768px) 50vw, 100vw"
      className={cn("aspect-square", className)}
    />
  );
  return (
    <section className="grid gap-1.5 bg-background pt-1.5 md:grid-cols-2">
      {photo(y)}
      <TableField project={y} lang={lang} model="y" className="glaze-cobalt on-glaze" />
      <TableField
        project={h}
        lang={lang}
        model="h"
        className="glaze-taupe on-glaze order-1 md:order-none"
      />
      {photo(h, h.gallery[4])}
    </section>
  );
}

const bustCopy = {
  tr: {
    title: "Büstler",
    dragon: "Pençelerine ve kanat uçlarına kolye, yüzük, anahtar asılıyor.",
    wolf: "Kurt büstü",
    wolfBody: "Rünler ve tüyler fırçayla, elde boyanıyor.",
    wolfClip: "Kurt büstünün fırçayla boyanması",
    ask: "WhatsApp’tan sorun",
    askText: "Merhaba, kurt büstü hakkında bilgi almak istiyorum.",
  },
  en: {
    title: "Busts",
    dragon: "Necklaces, rings and keys hang from its claws and wing tips.",
    wolf: "Wolf bust",
    wolfBody: "The runes and the fur are painted by hand, with a brush.",
    wolfClip: "Painting a wolf bust by brush",
    ask: "Ask on WhatsApp",
    askText: "Hi, I'd like to know more about the wolf bust.",
  },
};

function Busts({ lang }: { lang: Language }) {
  const c = bustCopy[lang];
  const dragon = getProjectBySlug("the-dragons-keeper")!;
  const caption = "mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1";
  return (
    <section className="wrap pb-24 md:pb-36">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 className={h2Class}>{c.title}</h2>
        <Link to={localePath(lang, "/work")} className="link text-lg font-semibold">
          {siteContent[lang].work.all}
        </Link>
      </div>
      <div className="mt-8 grid gap-x-1.5 gap-y-12 md:mt-12 md:grid-cols-[1.6fr_1fr]">
        <Link
          to={localePath(lang, `/work/${dragon.slug}`)}
          onClick={() =>
            trackEvent({ name: "project_view", slug: dragon.slug, projectName: dragon.name })
          }
          className="group"
        >
          <Picture
            image={dragon.cover}
            alt={dragon.cover.alt[lang]}
            sizes="(min-width: 768px) 62vw, 100vw"
            className="aspect-[5/4] overflow-hidden bg-tile md:aspect-auto md:h-[min(44vw,46rem)]"
          />
          <div className={cn(caption, "md:pr-8")}>
            <h3 className="title text-2xl underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current md:text-3xl">
              {dragon.name}
            </h3>
            <p className="text-lg tabular-nums">{priceLine(dragon, lang)}</p>
          </div>
          <p className="mt-1 max-w-md text-lg leading-snug">{c.dragon}</p>
        </Link>
        <div>
          <Clip
            name="kurt"
            label={c.wolfClip}
            className="aspect-[4/5] w-full md:aspect-auto md:h-[min(44vw,46rem)]"
          />
          <div className={caption}>
            <h3 className="title text-2xl md:text-3xl">{c.wolf}</h3>
            <a
              href={whatsappLink(c.askText)}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-lg font-semibold"
            >
              {c.ask}
            </a>
          </div>
          <p className="mt-1 max-w-md text-lg leading-snug">{c.wolfBody}</p>
        </div>
      </div>
    </section>
  );
}

const partCopy = {
  tr: {
    title: "Sizin için de üretiyoruz.",
    starts: [
      { title: "Bir fikrim var, çizimi yok.", slug: "product-design" },
      { title: "Dosyam hazır, basılması lazım.", slug: "3d-printing" },
      { title: "Parça kırıldı, yedeği satılmıyor.", slug: "3d-design-cad" },
      { title: "Aynısından onlarca lazım.", slug: "mold-design" },
    ],
    all: "Tüm hizmetler",
  },
  en: {
    title: "We make things for you, too.",
    starts: [
      { title: "I have an idea but no drawing.", slug: "product-design" },
      { title: "My file is ready and needs printing.", slug: "3d-printing" },
      { title: "A part broke and nobody sells it.", slug: "3d-design-cad" },
      { title: "I need dozens of the same thing.", slug: "mold-design" },
    ],
    all: "All services",
  },
};

function YourPart({ lang }: { lang: Language }) {
  const c = partCopy[lang];
  return (
    <section className="wrap grid gap-10 pb-24 md:pb-36 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-5">
        <h2 className={cn(h2Class, "max-w-[11ch]")}>{c.title}</h2>
        <Link
          to={localePath(lang, "/services")}
          className="link mt-6 inline-block text-lg font-semibold"
        >
          {c.all}
        </Link>
      </div>
      <ul className="lg:col-span-7">
        {c.starts.map((s) => (
          <li key={s.slug} className="border-b border-border first:border-t">
            <Link
              to={localePath(lang, `/services/${s.slug}`)}
              className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 md:py-7"
            >
              <span className="title text-[1.4rem] underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-current md:text-[2rem]">
                {s.title}
              </span>
              <span className="text-lg text-muted-foreground">
                {services.find((x) => x.slug === s.slug)?.title[lang]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
