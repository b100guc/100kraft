import { Link } from "@tanstack/react-router";
import { collectionPrice, formatPrice, type ProjectItem } from "@/data/projects";
import { localePath, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Picture } from "./Picture";

/** "₺499’dan başlıyor" for a range, a plain price for one product, "made to order" for the tables. */
export function priceLine(project: ProjectItem, lang: Language): string {
  const price = collectionPrice(project);
  if (price == null) return lang === "tr" ? "Siparişle yapılıyor" : "Made to order";
  const amount = formatPrice(price);
  const range = project.products.length > 1 || project.products.some((p) => p.priceFrom);
  if (!range) return amount;
  return lang === "tr" ? `${amount} ve üzeri` : `From ${amount}`;
}

export function ProjectCard({
  project,
  lang,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  aspect = "aspect-square",
  className,
}: {
  project: ProjectItem;
  lang: Language;
  sizes?: string;
  aspect?: string;
  className?: string;
}) {
  return (
    <Link
      to={localePath(lang, `/work/${project.slug}`)}
      onClick={() =>
        trackEvent({ name: "project_view", slug: project.slug, projectName: project.name })
      }
      className={cn("group block", className)}
    >
      <Picture
        image={project.cover}
        alt={project.cover.alt[lang]}
        sizes={sizes}
        className={cn("overflow-hidden rounded-md bg-tile", aspect)}
      />
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="title text-xl underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current md:text-2xl">
          {project.name}
        </h3>
        <p className="tabular-nums">{priceLine(project, lang)}</p>
      </div>
      <p className="mt-1 max-w-md text-muted-foreground">{project.summary[lang]}</p>
    </Link>
  );
}
