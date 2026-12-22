import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { faq } from "@/data/faq";
import { services } from "@/data/services";
import { localePath, siteContent, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Shared size for section headings. */
export const h2Class = "display text-[clamp(1.9rem,4.4vw,4rem)]";

/** Page header for inner pages: an optional way back, a large title, an optional lead. */
export function PageHeader({
  title,
  lead,
  back,
}: {
  title: string;
  lead?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="wrap pt-28 pb-12 md:pt-40 md:pb-16">
      {back && <BackLink {...back} className="mb-5" />}
      <h1 className="display max-w-[16ch] text-[clamp(2.4rem,7.4vw,7rem)] break-words hyphens-auto">
        {title}
      </h1>
      {lead && <p className="mt-6 max-w-[34rem] text-lg leading-snug md:text-2xl">{lead}</p>}
    </header>
  );
}

export function BackLink({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <p className={className}>
      <Link to={href} className="link font-semibold">
        {label}
      </Link>
    </p>
  );
}

/** Service names with one plain sentence each. The whole row is the link. */
export function ServiceList({ lang, exclude }: { lang: Language; exclude?: string }) {
  return (
    <ul className="grid gap-[3px] sm:grid-cols-2">
      {services
        .filter((s) => s.slug !== exclude)
        .map((s) => (
          <li key={s.slug} className="flex sm:last:odd:col-span-2">
            <Link
              to={localePath(lang, `/services/${s.slug}`)}
              onClick={() =>
                trackEvent({ name: "service_view", slug: s.slug, title: s.title[lang] })
              }
              className="flex w-full flex-col justify-between gap-6 rounded-md bg-card p-5 transition-colors duration-200 hover:bg-glaze hover:text-white sm:min-h-44 md:p-7"
            >
              <span className="title text-2xl md:text-[2rem]">{s.title[lang]}</span>
              <span className="max-w-[34ch] text-lg leading-snug">{s.short[lang]}</span>
            </Link>
          </li>
        ))}
    </ul>
  );
}

/** Numbered because the steps really do happen in this order. */
export function Steps({
  title,
  steps,
}: {
  title: string;
  steps: { title: string; body: string }[];
}) {
  return (
    <section className="on-glaze">
      <div className="wrap py-20 md:py-28">
        <h2 className={cn(h2Class, "max-w-[18ch]")}>{title}</h2>
        <ol
          className={cn(
            "mt-12 grid gap-x-8 gap-y-10 md:mt-16 md:grid-cols-2",
            steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
          )}
        >
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 lg:block">
              <span
                aria-hidden
                className="title flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-white text-xl text-glaze tabular-nums"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="title text-2xl lg:mt-5">{s.title}</h3>
                <p className="mt-2 max-w-sm text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ProcessSection({ lang }: { lang: Language }) {
  const t = siteContent[lang].process;
  return <Steps title={t.title} steps={t.steps} />;
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.q} className="group border-b border-border">
          <summary className="title flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl md:text-2xl [&::-webkit-details-marker]:hidden">
            {item.q}
            <svg
              viewBox="0 0 20 20"
              aria-hidden
              className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-45"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M10 2v16M2 10h16" />
            </svg>
          </summary>
          <p className="max-w-[60ch] pb-6 text-lg">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ lang }: { lang: Language }) {
  return (
    <section className="wrap grid gap-8 py-20 md:py-28 lg:grid-cols-12">
      <h2 className={cn(h2Class, "lg:col-span-5")}>
        {lang === "tr" ? "Sık sorulanlar" : "Common questions"}
      </h2>
      <div className="lg:col-span-7">
        <FaqList items={faq[lang]} />
      </div>
    </section>
  );
}
