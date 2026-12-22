import {
  catalogue,
  formatPrice,
  optionSummary,
  productLabel,
  type Img,
  type StoreProduct,
} from "@/data/projects";
import type { Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Picture } from "./Picture";

const t = {
  tr: { soldOut: "Tükendi", store: "mağazada aç" },
  en: { soldOut: "Sold out", store: "open in store" },
};

export function Price({ product, className }: { product: StoreProduct; className?: string }) {
  if (product.price == null) return null;
  return (
    <span className={cn("whitespace-nowrap tabular-nums", className)}>
      {product.listPrice != null && (
        <s className="mr-2 text-muted-foreground">{formatPrice(product.listPrice)}</s>
      )}
      {formatPrice(product.price)}
      {product.priceFrom && "+"}
    </span>
  );
}

function ProductTile({
  product,
  image,
  lang,
}: {
  product: StoreProduct;
  image: Img;
  lang: Language;
}) {
  const summary = optionSummary(product, lang);
  return (
    <a
      href={product.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${productLabel(product, lang)}, ${t[lang].store}`}
      onClick={() =>
        trackEvent({ name: "store_click", destination: product.url, location: "catalogue" })
      }
      className="group block"
    >
      <Picture
        image={image}
        alt={image.alt[lang]}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        className="aspect-square overflow-hidden rounded-md bg-tile"
      />
      <p className="mt-3 font-semibold leading-snug underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current">
        {productLabel(product, lang)}
      </p>
      {summary && <p className="text-[0.9375rem] text-muted-foreground">{summary}</p>}
      <p className="mt-1">
        {product.inStock ? <Price product={product} /> : <span>{t[lang].soldOut}</span>}
      </p>
    </a>
  );
}

export function CatalogueGrid({ lang }: { lang: Language }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
      {catalogue().map(({ product, image }) => (
        <ProductTile key={product.slug} product={product} image={image} lang={lang} />
      ))}
    </div>
  );
}
