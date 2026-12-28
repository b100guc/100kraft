import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { contact, localePath, siteContent, type Language } from "@/data/translations";
import { analyticsEnabled, openConsentSettings, trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ButtonLink } from "./Button";
import { TiledWordmark } from "./Brand";
import { Nav } from "./Nav";
import { h2Class } from "./Sections";

export function SiteLayout({ lang, children }: { lang: Language; children: ReactNode }) {
  return (
    <>
      <span id="top" />
      <a
        href="#content"
        className="fixed top-2 left-2 z-[60] -translate-y-20 rounded-md bg-sun px-4 py-2 font-semibold text-[#14202e] focus:translate-y-0"
      >
        {siteContent[lang].nav.skip}
      </a>
      <Nav lang={lang} />
      <main id="content">{children}</main>
      <Footer lang={lang} />
    </>
  );
}

export function ContactBlock({ lang }: { lang: Language }) {
  const t = siteContent[lang].contact;
  return (
    <section id="contact" className="on-glaze">
      <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 className={cn(h2Class, "max-w-[13ch] text-[clamp(2.2rem,6vw,5.75rem)]")}>
            {t.title}
          </h2>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-[36rem] text-lg leading-snug md:text-xl">{t.lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink
              href={localePath(lang, "/start-project")}
              variant="sun"
              onClick={() => trackEvent({ name: "start_project_click", location: "contact" })}
            >
              {t.cta}
            </ButtonLink>
            <ButtonLink href={contact.whatsapp} variant="outline">
              {t.whatsapp}
            </ButtonLink>
          </div>
          <a
            href={`mailto:${contact.email}`}
            onClick={() =>
              trackEvent({ name: "email_click", address: contact.email, location: "contact" })
            }
            className="link mt-7 inline-block text-lg font-semibold"
          >
            {contact.email}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer({ lang }: { lang: Language }) {
  const nav = siteContent[lang].nav;
  const t = siteContent[lang].footer;
  const link =
    "inline-block py-1 underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current";

  return (
    <footer className="on-glaze-deep">
      <div className="wrap pt-14 md:pt-20">
        <Link to={localePath(lang, "/")} aria-label="100KRAFT" className="block">
          <TiledWordmark className="h-auto w-full" />
        </Link>
      </div>
      <div className="wrap grid gap-x-8 gap-y-8 py-12 text-lg grid-cols-2 md:py-16 lg:grid-cols-4">
        <nav className="flex flex-col items-start">
          <Link to={localePath(lang, "/work")} className={link}>
            {nav.work}
          </Link>
          <Link to={localePath(lang, "/services")} className={link}>
            {nav.services}
          </Link>
          <Link to={localePath(lang, "/atelier")} className={link}>
            {nav.atelier}
          </Link>
          <Link to="/blog" className={link}>
            {nav.blog}
          </Link>
        </nav>
        <nav className="flex flex-col items-start">
          <Link
            to="/kendin-yap"
            className={link}
            onClick={() => trackEvent({ name: "configurator_click", location: "footer" })}
          >
            {nav.diy}
          </Link>
          <Link to={localePath(lang, "/start-project")} className={link}>
            {nav.startProject}
          </Link>
          <a
            href={contact.store}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent({ name: "store_click", destination: contact.store, location: "footer" })
            }
            className={link}
          >
            {nav.store}
          </a>
          <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className={link}>
            Instagram
          </a>
          <a href={contact.studio} target="_blank" rel="noopener" className={link}>
            100Kraft Studio
          </a>
        </nav>
        <div className="flex flex-col items-start">
          <a href={`mailto:${contact.email}`} className={link}>
            {contact.email}
          </a>
          <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className={link}>
            {contact.phone}
          </a>
          <span className="py-1">{siteContent[lang].contact.location}</span>
        </div>
        <div className="flex flex-col items-start lg:items-end">
          <a href="#top" className={link}>
            {t.top}
          </a>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 pb-8 text-[0.9375rem] text-muted-foreground">
        <span>© {new Date().getFullYear()} 100KRAFT</span>
        <a
          href="https://www.varsakrehberi.com/isletme/100kraft"
          rel="nofollow noopener"
          target="_blank"
          title="100KRAFT, Varsak Rehberi"
          className="inline-flex items-center gap-2 hover:text-foreground"
        >
          <img
            src="/varsak-rehberi-rozet.webp"
            alt="Varsak Rehberi'nde"
            width={20}
            height={20}
            loading="lazy"
            decoding="async"
            className="h-5 w-5 rounded-full"
          />
          Varsak Rehberi
        </a>
        {analyticsEnabled && (
          <button type="button" onClick={openConsentSettings} className="hover:text-foreground">
            {lang === "tr" ? "Çerez tercihi" : "Cookie choice"}
          </button>
        )}
        <a
          href="https://grainzdigital.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground"
        >
          {t.by}
        </a>
      </div>
    </footer>
  );
}
