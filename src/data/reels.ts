import type { Language } from "@/data/translations";

export interface Reel {
  code: string;
  url: string;
  caption: Record<Language, string>;
  featured?: boolean;
}

/** Recent Instagram reels encoded to public/reels/<code>.(mp4|webp). */
export const reels: Reel[] = [
  {
    code: "Dg-jd9RIoS7",
    url: "https://www.instagram.com/reel/Dg-jd9RIoS7/",
    caption: { tr: "H Koleksiyon · Karo orta sehpa", en: "H Collection · Tiled coffee table" },
    featured: true,
  },
  {
    code: "DgpYk0rgs8Z",
    url: "https://www.instagram.com/reel/DgpYk0rgs8Z/",
    caption: { tr: "Y Koleksiyon · Karo yan sehpa", en: "Y Collection · Tiled side table" },
    featured: true,
  },
  {
    code: "DfNiB_0ovnT",
    url: "https://www.instagram.com/reel/DfNiB_0ovnT/",
    caption: { tr: "Silikon kalıptan beton panel", en: "Concrete panel out of the mould" },
  },
  {
    code: "DfDFTbMIM3D",
    url: "https://www.instagram.com/reel/DfDFTbMIM3D/",
    caption: { tr: "Kurt büstü", en: "Wolf bust" },
  },
];
