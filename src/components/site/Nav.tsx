import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { contact, localePath, siteContent, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Brand";
import { buttonClass } from "./Button";

function alternatePath(pathname: string, isEn: boolean): string {
  if (isEn) {
    const stripped = pathname.replace(/^\/en/, "");
    return stripped === "" ? "/" : stripped;
  }
  // The blog is Turkish only.
  if (pathname.startsWith("/blog")) return "/en";
  return pathname === "/" ? "/en" : `/en${pathname}`;
}

export function Nav({ lang }: { lang: Language }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const t = siteContent[lang].nav;
  const isEn = lang === "en";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const links = [
    { href: localePath(lang, "/work"), label: t.work },
    { href: "/kendin-yap", label: t.diy },
    { href: localePath(lang, "/services"), label: t.services },
    { href: localePath(lang, "/atelier"), label: t.atelier },
    { href: "/blog", label: t.blog },
  ];
  const startHref = localePath(lang, "/start-project");
  const item =
    "underline decoration-transparent decoration-2 underline-offset-[6px] transition-colors hover:decoration-current";
  const langLink = (
    <Link
      to={alternatePath(pathname, isEn)}
      className={cn("px-2 py-2 font-semibold", item)}
      hrefLang={isEn ? "tr" : "en"}
      title={isEn ? "Türkçe" : "English"}
    >
      {isEn ? "TR" : "EN"}
    </Link>
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        open ? "on-glaze" : scrolled ? "bg-background" : "bg-transparent",
      )}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link to={localePath(lang, "/")} aria-label="100KRAFT" className="shrink-0">
          <Wordmark className="h-5 w-auto md:h-[22px]" />
        </Link>

        <nav className="hidden items-center gap-7 font-semibold lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              activeProps={{ className: "!decoration-current" }}
              className={item}
            >
              {l.label}
            </Link>
          ))}
          <a
            href={contact.store}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent({ name: "store_click", destination: contact.store, location: "nav" })
            }
            className={item}
          >
            {t.store}
          </a>
          <a href={contact.studio} target="_blank" rel="noopener" className={item}>
            {t.studio}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {langLink}
          <Link
            to={startHref}
            onClick={() => trackEvent({ name: "start_project_click", location: "nav" })}
            className={buttonClass("solid", "hidden min-h-10 py-1.5 lg:inline-flex")}
          >
            {t.startProject}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={buttonClass("solid", "min-h-10 px-4 py-1.5 lg:hidden")}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? t.close : t.menu}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="wrap flex h-[calc(100svh-4rem)] flex-col justify-between overflow-y-auto pt-4 pb-8 lg:hidden"
        >
          <nav className="flex flex-col items-start">
            {[...links, { href: startHref, label: t.startProject }].map((l) => (
              <Link
                key={l.href}
                to={l.href}
                className="display py-2 text-[clamp(2rem,10.5vw,3.5rem)]"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <a
              href={contact.store}
              target="_blank"
              rel="noopener noreferrer"
              className="display py-2 text-[clamp(2rem,10.5vw,3.5rem)]"
            >
              {t.store}
            </a>
            <a
              href={contact.studio}
              target="_blank"
              rel="noopener"
              className="display py-2 text-[clamp(2rem,10.5vw,3.5rem)]"
            >
              {t.studio}
            </a>
          </nav>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-lg">
            <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="link">
              WhatsApp
            </a>
            <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="link">
              Instagram
            </a>
            <a href={`mailto:${contact.email}`} className="link">
              {contact.email}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
