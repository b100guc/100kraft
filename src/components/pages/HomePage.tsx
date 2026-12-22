import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { getProjectBySlug, projects, storeProducts, type ProjectItem } from "@/data/projects";
import { contact, localePath, siteContent, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { Arrow, ButtonLink } from "@/components/site/Button";
import { HeroTileStage } from "@/components/site/HeroTileStage";
import { InstagramIcon } from "@/components/site/Instagram";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { Picture } from "@/components/site/Picture";
import { ReelPhone } from "@/components/site/ReelPhone";
import { Label, SectionHead, ServiceList } from "@/components/site/Sections";
import { WorkIndex } from "@/components/site/WorkIndex";

export function HomePage({ lang }: { lang: Language }) {
  return (
    <SiteLayout lang={lang} navOverlay={false}>
      <Hero lang={lang} />
      <Chain lang={lang} />
      <TileSpotlight lang={lang} />
      <Work lang={lang} />
      <Workshop lang={lang} />
      <Services lang={lang} />
      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}

function Hero({ lang }: { lang: Language }) {
  const t = siteContent[lang].hero;

  return (
    <section className="overflow-hidden bg-background text-foreground">
      <div className="wrap pt-24 pb-12 md:pt-28 md:pb-16 lg:flex lg:min-h-[84svh] lg:items-center lg:py-24">
        <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1 className="display mt-4 text-[13.5vw] leading-[0.9] sm:text-[9vw] lg:text-[5.4vw] 2xl:text-[4.85rem]">
              {t.title}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-snug text-muted-foreground md:text-xl">
              {t.lead}
            </p>
            <div className="mt-8 hidden flex-wrap gap-3 lg:flex">
              <ButtonLink
                href={localePath(lang, "/start-project")}
                onClick={() => trackEvent({ name: "start_project_click", location: "hero" })}
              >
                {t.cta}
                <Arrow />
              </ButtonLink>
              <ButtonLink
                href={contact.store}
                variant="outline"
                onClick={() =>
                  trackEvent({ name: "store_click", destination: contact.store, location: "hero" })
                }
              >
                {t.secondary}
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <HeroTileStage lang={lang} />
          </div>

          <div className="flex flex-wrap gap-3 lg:hidden">
            <ButtonLink
              href={localePath(lang, "/start-project")}
              onClick={() => trackEvent({ name: "start_project_click", location: "hero" })}
            >
              {t.cta}
              <Arrow />
            </ButtonLink>
            <ButtonLink
              href={contact.store}
              variant="outline"
              onClick={() =>
                trackEvent({ name: "store_click", destination: contact.store, location: "hero" })
              }
            >
              {t.secondary}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Chain({ lang }: { lang: Language }) {
  const t = siteContent[lang].chain;
  return (
    <section className="on-ink border-y border-border">
      <div className="wrap flex flex-col gap-4 py-6 md:flex-row md:items-center md:gap-10 md:py-7">
        <p className="eyebrow shrink-0 !text-accent">{t.label}</p>
        <ol className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-1 md:justify-between md:gap-x-4">
          {t.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3 md:flex-1 md:gap-4">
              <span className="display text-2xl md:text-3xl xl:text-4xl">{step}</span>
              {i < t.steps.length - 1 && (
                <span aria-hidden className="h-px w-4 bg-border md:w-auto md:flex-1" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SpotlightCard({
  project,
  lang,
  aspectClass,
  sizes,
}: {
  project: ProjectItem;
  lang: Language;
  aspectClass: string;
  sizes: string;
}) {
  const [hovered, setHovered] = useState(false);
  const altImage = project.gallery[0];

  return (
    <Link
      to={localePath(lang, `/work/${project.slug}`)}
      onClick={() =>
        trackEvent({ name: "project_view", slug: project.slug, projectName: project.name })
      }
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onFocus={() => setHovered(true)}
      className="group block"
    >
      <div className={`relative overflow-hidden bg-tile ${aspectClass}`}>
        <Picture
          image={project.cover}
          alt={project.cover.alt[lang]}
          sizes={sizes}
          className="absolute inset-0"
          imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        {altImage && hovered && (
          <Picture
            image={altImage}
            alt=""
            sizes={sizes}
            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <div>
          <h2 className="display text-3xl transition-colors group-hover:text-accent md:text-4xl">
            {project.name}
          </h2>
          <p className="mt-1 text-[0.9375rem] text-muted-foreground">{project.summary[lang]}</p>
        </div>
        <span className="spec shrink-0 text-muted-foreground">{project.metaLabel?.[lang]}</span>
      </div>
    </Link>
  );
}

function TileSpotlight({ lang }: { lang: Language }) {
  const yCol = getProjectBySlug("y-koleksiyon");
  const hCol = getProjectBySlug("h-koleksiyon");
  if (!yCol || !hCol) return null;

  return (
    <section className="border-b border-border">
      <div className="wrap py-20 md:py-28">
        <Label index="01" aside="10 × 10 CM" className="mb-8 md:mb-10">
          {lang === "tr" ? "Karo mobilya koleksiyonları" : "Ceramic tile furniture"}
        </Label>

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <SpotlightCard
              project={yCol}
              lang={lang}
              aspectClass="aspect-[4/5]"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>

          <div className="lg:col-span-7 lg:pt-12">
            <SpotlightCard
              project={hCol}
              lang={lang}
              aspectClass="aspect-[4/3]"
              sizes="(min-width: 1024px) 54vw, 100vw"
            />

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-5 sm:px-6">
              <div>
                <p className="eyebrow text-accent">
                  {lang === "tr" ? "Karo stüdyo" : "Tile studio"}
                </p>
                <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">
                  {lang === "tr"
                    ? "Karo rengi, derz tonu ve ölçüyü odana göre 3D olarak seç."
                    : "Choose your glaze colour, grout tone and table proportions in 3D."}
                </p>
              </div>
              <ButtonLink
                href="/kendin-yap"
                variant="outline"
                onClick={() => trackEvent({ name: "configurator_click", location: "home" })}
              >
                {lang === "tr" ? "Kendin Yap 3D" : "Open 3D Studio"}
                <Arrow />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Work({ lang }: { lang: Language }) {
  const t = siteContent[lang].work;
  return (
    <section>
      <div className="wrap py-20 md:py-28">
        <SectionHead
          title={t.title}
          index="02"
          label={t.label}
          aside={`${projects.length} ${t.collections} · ${storeProducts.length} ${t.products}`}
          href={localePath(lang, "/work")}
          linkLabel={t.all}
        />
        <p className="mt-5 max-w-md text-lg text-muted-foreground">{t.lead}</p>
        <div className="mt-10 md:mt-14">
          <WorkIndex lang={lang} />
        </div>
      </div>
    </section>
  );
}

function Workshop({ lang }: { lang: Language }) {
  const t = siteContent[lang].workshop;
  return (
    <section className="on-ink overflow-hidden">
      <div className="wrap py-20 md:py-28">
        <Label index="03" aside="@100kraft">
          {t.label}
        </Label>
        <div className="mt-10 grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="display text-[15vw] md:text-7xl lg:text-8xl">{t.title}</h2>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">{t.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={contact.instagram}>
                <InstagramIcon className="h-[18px] w-[18px]" />
                @100kraft
              </ButtonLink>
              <ButtonLink href={localePath(lang, "/atelier")} variant="outline">
                {t.about}
                <Arrow />
              </ButtonLink>
            </div>
          </div>
          <div className="lg:col-span-8">
            <ReelPhone lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Services({ lang }: { lang: Language }) {
  const t = siteContent[lang].services;
  return (
    <section>
      <div className="wrap py-20 md:py-28">
        <SectionHead
          title={t.title}
          index="04"
          label={t.label}
          href={localePath(lang, "/services")}
          linkLabel={t.all}
        />
        <p className="mt-5 max-w-lg text-lg text-muted-foreground">{t.lead}</p>
        <div className="mt-10 md:mt-14">
          <ServiceList lang={lang} />
        </div>
      </div>
    </section>
  );
}
