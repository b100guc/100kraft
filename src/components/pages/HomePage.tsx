import { Link } from "@tanstack/react-router";
import { getProjectBySlug, type ProjectItem } from "@/data/projects";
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
import { ProjectCard } from "@/components/site/ProjectCard";
import { h2Class } from "@/components/site/Sections";
import { TILE_TABLES } from "@/components/site/tileFurnitureMeta";

export function HomePage({ lang }: { lang: Language }) {
  return (
    <SiteLayout lang={lang}>
      <Hero lang={lang} />
      <MakingOf lang={lang} />
      <Tables lang={lang} />
      <PanelWall lang={lang} />
      <OtherWork lang={lang} />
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

function OtherWork({ lang }: { lang: Language }) {
  const dragon = getProjectBySlug("the-dragons-keeper")!;
  const flexi = getProjectBySlug("flexi-dragons")!;
  const fire = getProjectBySlug("kamp-atesi")!;
  const tag = getProjectBySlug("grainztag-pet")!;
  const flexiShot = { ...flexi, cover: flexi.gallery[1] ?? flexi.cover };
  return (
    <section className="wrap pb-20 md:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 className={h2Class}>
          {lang === "tr" ? "Atölyeden çıkan diğerleri" : "Also from the workshop"}
        </h2>
        <Link to={localePath(lang, "/work")} className="link text-lg font-semibold">
          {siteContent[lang].work.all}
        </Link>
      </div>
      <div className="mt-10 grid gap-x-3 gap-y-10 sm:grid-cols-2 md:mt-14 md:gap-x-5 lg:grid-cols-12">
        <ProjectCard
          project={dragon}
          lang={lang}
          aspect="aspect-square lg:aspect-[16/10]"
          sizes="(min-width: 1024px) 66vw, (min-width: 640px) 50vw, 100vw"
          className="lg:col-span-8"
        />
        <ProjectCard
          project={fire}
          lang={lang}
          aspect="aspect-square lg:aspect-[78/100]"
          className="lg:col-span-4"
        />
        <ProjectCard project={tag} lang={lang} aspect="aspect-square" className="lg:col-span-5" />
        <ProjectCard
          project={flexiShot}
          lang={lang}
          aspect="aspect-square lg:aspect-[142/100]"
          sizes="(min-width: 1024px) 58vw, (min-width: 640px) 50vw, 100vw"
          className="lg:col-span-7"
        />
      </div>
    </section>
  );
}

const partCopy = {
  tr: {
    title: "Aklınızda başka bir parça mı var?",
    lead: "Kendi ürünlerimizi yaptığımız atölye sizin işiniz için de çalışıyor. Size en yakın cümleyi seçin.",
    starts: [
      { title: "Bir fikrim var, çizimi yok.", slug: "product-design" },
      { title: "Dosyam hazır, basılması lazım.", slug: "3d-printing" },
      { title: "Parça kırıldı, yedeği satılmıyor.", slug: "3d-design-cad" },
      { title: "Aynısından onlarca lazım.", slug: "mold-design" },
    ],
    all: "Tüm hizmetler",
    wolf: "Kurt büstünün fırçayla boyanması",
    cast: "Beton karışımının hazırlanıp silikon kalıba dökülmesi",
  },
  en: {
    title: "Have another part in mind?",
    lead: "The workshop that makes our own products works for you too. Pick the sentence closest to yours.",
    starts: [
      { title: "I have an idea but no drawing.", slug: "product-design" },
      { title: "My file is ready and needs printing.", slug: "3d-printing" },
      { title: "A part broke and nobody sells it.", slug: "3d-design-cad" },
      { title: "I need dozens of the same thing.", slug: "mold-design" },
    ],
    all: "All services",
    wolf: "Painting a wolf bust by brush",
    cast: "Mixing concrete and pouring it into a silicone mould",
  },
};

function YourPart({ lang }: { lang: Language }) {
  const c = partCopy[lang];
  return (
    <section className="wrap grid gap-10 pb-20 md:pb-28 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <h2 className={cn(h2Class, "max-w-[14ch]")}>{c.title}</h2>
        <p className="mt-5 max-w-[34rem] text-lg leading-snug md:text-xl">{c.lead}</p>
        <ul className="mt-8 grid gap-[3px] md:mt-12">
          {c.starts.map((s) => (
            <li key={s.slug}>
              <Link
                to={localePath(lang, `/services/${s.slug}`)}
                className="title block rounded-md bg-card px-5 py-5 text-xl transition-colors duration-200 hover:bg-glaze hover:text-white md:px-7 md:py-6 md:text-[1.75rem]"
              >
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to={localePath(lang, "/services")}
          className="link mt-6 inline-block text-lg font-semibold"
        >
          {c.all}
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-1.5 lg:col-span-5">
        <Clip name="kurt" label={c.wolf} className="h-full max-h-[80svh] w-full rounded-md" />
        <Clip name="dokum" label={c.cast} className="h-full max-h-[80svh] w-full rounded-md" />
      </div>
    </section>
  );
}
