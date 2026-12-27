import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { posts } from "@/data/blog";
import {
  getNextProject,
  optionSummary,
  productLabel,
  projects,
  type ProjectItem,
} from "@/data/projects";
import { services } from "@/data/services";
import { contact, localePath, siteContent, whatsappLink, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { whenIdle } from "@/lib/idle";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/site/Button";
import { CatalogueGrid, Price } from "@/components/site/Catalogue";
import { HeroTileStage } from "@/components/site/HeroTileStage";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { Picture } from "@/components/site/Picture";
import { ProjectCard } from "@/components/site/ProjectCard";
import { BackLink, h2Class, PageHeader } from "@/components/site/Sections";

const copy = {
  tr: {
    back: "Tüm işler",
    services: "Hizmetler",
    next: "Sıradaki iş",
    similar: "Benzer bir şey yaptır",
    soldOut: "Tükendi",
    buy: "Mağazadan al",
    all: "Mağazadakiler",
    allLead: "Hazır ürünlerin tamamı, güncel fiyatlarıyla. Tıklayınca mağaza açılır.",
    store: "Mağazaya git",
    view: "Görünüm",
    photo: "Fotoğraf",
    model: "3D model",
    order: "Siparişle yapılıyor",
    orderLead:
      "Karo rengini, derzi ve ölçüyü önce ekranda deneyin. Tasarımınızı bize gönderdiğinizde fiyatını yazıyoruz.",
    configurator: "Kendi sehpanı tasarla",
    whatsapp: "WhatsApp’tan fiyat al",
  },
  en: {
    back: "All work",
    services: "Services",
    next: "Next piece",
    similar: "Have something similar made",
    soldOut: "Sold out",
    buy: "Buy from the store",
    all: "In the store",
    allLead: "Everything that is ready to buy, at current prices. Links open the store.",
    store: "Visit the store",
    view: "View",
    photo: "Photo",
    model: "3D model",
    order: "Made to order",
    orderLead:
      "Try tile colours, grout and size on screen first. Send us your design and we reply with a price.",
    configurator: "Design your own table",
    whatsapp: "Get a price on WhatsApp",
  },
};

/** Two tables, then three, then two. */
const SPANS = [
  "sm:col-span-3",
  "sm:col-span-3",
  "sm:col-span-3 lg:col-span-2",
  "sm:col-span-3 lg:col-span-2",
  "sm:col-span-6 lg:col-span-2",
  "sm:col-span-3",
  "sm:col-span-3",
];

export function WorkIndexPage({ lang }: { lang: Language }) {
  const t = siteContent[lang].work;
  const c = copy[lang];
  return (
    <SiteLayout lang={lang}>
      <PageHeader title={t.title} lead={t.lead} />
      <section className="wrap grid gap-x-5 gap-y-12 pb-20 sm:grid-cols-6 md:pb-28">
        {projects.map((p, i) => (
          <ProjectCard
            key={p.slug}
            project={p}
            lang={lang}
            className={SPANS[i] ?? "sm:col-span-2"}
            aspect={
              i === 4
                ? "aspect-square sm:aspect-[2/1] lg:aspect-square"
                : i > 4
                  ? "aspect-square sm:aspect-[4/3]"
                  : "aspect-square"
            }
            sizes={
              i < 2 || i > 4
                ? "(min-width: 640px) 50vw, 100vw"
                : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            }
          />
        ))}
      </section>

      <section className="bg-card">
        <div className="wrap py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className={h2Class}>{c.all}</h2>
              <p className="mt-4 max-w-[34rem] text-lg leading-snug">{c.allLead}</p>
            </div>
            <ButtonLink
              href={contact.store}
              variant="outline"
              onClick={() =>
                trackEvent({ name: "store_click", destination: contact.store, location: "work" })
              }
            >
              {c.store}
            </ButtonLink>
          </div>
          <div className="mt-10 md:mt-14">
            <CatalogueGrid lang={lang} />
          </div>
        </div>
      </section>
      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}

export function WorkDetailPage({ lang, project }: { lang: Language; project: ProjectItem }) {
  const c = copy[lang];
  const next = getNextProject(project.slug);
  const related = services.filter((s) => project.services.includes(s.slug));
  const [view, setView] = useState<"photo" | "3d">("photo");

  useEffect(() => {
    setView("photo");
    if (import.meta.env.SSR || !project.model3d) return;
    return whenIdle(() => {
      void import("@/components/site/TileFurnitureCanvas").catch(() => {});
    });
  }, [project.slug, project.model3d]);

  return (
    <SiteLayout lang={lang}>
      <article className="pt-16 pb-20 md:pb-28">
        <div className="lg:grid lg:grid-cols-2">
          <div className="relative lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:self-start">
            {project.model3d && view === "3d" ? (
              <HeroTileStage
                lang={lang}
                lockedModel={project.model3d}
                variant="detail"
                className="lg:aspect-auto lg:h-full"
              />
            ) : (
              <Picture
                image={project.cover}
                alt={project.cover.alt[lang]}
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
                className="aspect-square overflow-hidden bg-tile lg:aspect-auto lg:h-full"
              />
            )}
            {project.model3d && (
              <div
                role="group"
                aria-label={c.view}
                className="absolute top-4 left-5 z-10 flex rounded-md bg-card p-[3px] md:left-10 lg:top-6 xl:left-14"
              >
                {(["photo", "3d"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={cn(
                      "min-h-10 rounded-sm px-4 text-[0.9375rem] font-semibold transition-colors duration-200",
                      view === v ? "bg-foreground text-background" : "hover:bg-tile",
                    )}
                  >
                    {v === "photo" ? c.photo : c.model}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="px-5 pt-8 pb-12 md:px-10 lg:pt-14 lg:pb-14 xl:px-14">
            <BackLink href={localePath(lang, "/work")} label={c.back} />
            <h1 className="display mt-5 text-[clamp(2.4rem,5vw,5rem)] break-words">
              {project.name}
            </h1>
            <p className="mt-5 max-w-[32rem] text-xl leading-snug md:text-2xl">
              {project.summary[lang]}
            </p>
            <p className="mt-5 max-w-[60ch] text-lg">{project.body[lang]}</p>

            {project.customOrder && (
              <div className="mt-9 rounded-md bg-card p-5 md:p-7">
                <h2 className="title text-2xl">{c.order}</h2>
                <p className="mt-2 max-w-[48ch]">{c.orderLead}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <ButtonLink
                    href={project.customOrder.configuratorHref}
                    onClick={() =>
                      trackEvent({ name: "configurator_click", location: `work_${project.slug}` })
                    }
                  >
                    {c.configurator}
                  </ButtonLink>
                  <ButtonLink
                    href={whatsappLink(project.customOrder.whatsappText[lang])}
                    variant="outline"
                  >
                    {c.whatsapp}
                  </ButtonLink>
                </div>
              </div>
            )}

            {project.products.length > 0 && (
              <div className="mt-9">
                <h2 className="title text-2xl">{c.buy}</h2>
                <ul className="mt-4 grid gap-[3px]">
                  {project.products.map((p) => (
                    <li key={p.slug}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent({
                            name: "store_click",
                            destination: p.url,
                            location: `work_${project.slug}`,
                          })
                        }
                        className="flex items-center justify-between gap-4 rounded-md bg-card px-5 py-4 transition-colors duration-200 hover:bg-glaze hover:text-white [&:hover_*]:text-white"
                      >
                        <span className="min-w-0">
                          <span className="block text-lg font-semibold leading-snug">
                            {productLabel(p, lang)}
                          </span>
                          <span className="block text-muted-foreground">
                            {p.inStock ? optionSummary(p, lang) : c.soldOut}
                          </span>
                        </span>
                        <Price product={p} className="shrink-0 text-lg font-semibold" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <dl className="mt-10 border-t border-border">
              {project.specs.map((s) => (
                <SpecRow key={s.label.en} label={s.label[lang]}>
                  {s.value[lang]}
                </SpecRow>
              ))}
              <SpecRow label={c.services}>
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  {related.map((s) => (
                    <Link
                      key={s.slug}
                      to={localePath(lang, `/services/${s.slug}`)}
                      className="link"
                    >
                      {s.title[lang]}
                    </Link>
                  ))}
                </span>
              </SpecRow>
              {lang === "tr" && project.customOrder && (
                <SpecRow label="Blogdan">
                  <span className="grid gap-1">
                    {posts
                      .filter((p) => p.category === "Karo")
                      .map((p) => (
                        <Link key={p.slug} to={`/blog/${p.slug}` as string} className="link">
                          {p.title}
                        </Link>
                      ))}
                  </span>
                </SpecRow>
              )}
            </dl>

            <p className="mt-8">
              <Link to={localePath(lang, "/start-project")} className="link font-semibold">
                {c.similar}
              </Link>
            </p>
          </div>
        </div>

        {project.gallery.length > 0 && <Gallery project={project} lang={lang} />}
      </article>

      <Link to={localePath(lang, `/work/${next.slug}`)} className="on-glaze group block">
        <div className="grid sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-10 px-5 py-10 md:px-10 md:py-14 xl:px-14">
            <p className="text-lg">{c.next}</p>
            <div>
              <p className="display text-[clamp(2.2rem,5vw,5rem)] underline decoration-transparent decoration-4 underline-offset-8 transition-colors duration-200 group-hover:decoration-current">
                {next.name}
              </p>
              <p className="mt-3 max-w-md text-lg leading-snug">{next.summary[lang]}</p>
            </div>
          </div>
          <Picture
            image={next.cover}
            alt=""
            sizes="(min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] overflow-hidden bg-tile lg:aspect-[16/9]"
          />
        </div>
      </Link>
    </SiteLayout>
  );
}

function SpecRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-4 border-b border-border py-3 md:grid-cols-[9rem_1fr]">
      <dt className="font-semibold">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Photos set edge to edge with a grout line between them, never leaving a hole in the grid. */
function Gallery({ project, lang }: { project: ProjectItem; lang: Language }) {
  const n = project.gallery.length;
  const odd = n % 2 === 1;
  // Eleven photos go three, four, four.
  const cols = n === 11 ? 12 : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 6 : n === 1 ? 1 : 3;
  return (
    <div
      className={cn(
        "mt-[3px] grid grid-cols-2 gap-[3px] lg:mt-0",
        cols === 4 && "lg:grid-cols-4",
        cols === 3 && "lg:grid-cols-3",
        cols === 6 && "lg:grid-cols-6",
        cols === 12 && "lg:grid-cols-12",
        cols === 1 && "grid-cols-1",
      )}
    >
      {project.gallery.map((image, i) => (
        <Picture
          key={image.src}
          image={image}
          alt={image.alt[lang]}
          sizes="(min-width: 1024px) 33vw, 50vw"
          className={cn(
            "aspect-square overflow-hidden bg-tile",
            odd && i === 0 && n > 1 && "col-span-2 aspect-[2/1] lg:col-span-1 lg:aspect-square",
            cols === 6 && (i < 2 ? "lg:col-span-3 lg:aspect-[3/2]" : "lg:col-span-2"),
            cols === 12 && (i < 3 ? "lg:col-span-4" : "lg:col-span-3"),
            cols === 1 && "aspect-[4/3] lg:aspect-[5/2]",
          )}
        />
      ))}
    </div>
  );
}
