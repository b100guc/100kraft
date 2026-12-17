import type { Language } from "@/data/translations";
import type { GlazeFinishId, TableModelId } from "./tileGeometry";

type Localized = Record<Language, string>;

export interface TileFinishMeta {
  id: GlazeFinishId;
  label: Localized;
  tileHex: string;
  groutHex: string;
}

export interface TileTableMeta {
  id: TableModelId;
  slug: string;
  code: string;
  name: Localized;
  subtitle: Localized;
  dimensions: string;
  tileModule: string;
  surfaceNote: Localized;
  defaultFinish: GlazeFinishId;
}

export const TILE_FINISHES: TileFinishMeta[] = [
  {
    id: "cobalt",
    label: { tr: "Kobalt Sır", en: "Cobalt Glaze" },
    tileHex: "#183563",
    groutHex: "#F4EFE6",
  },
  {
    id: "taupe",
    label: { tr: "Vizon Bej", en: "Warm Taupe" },
    tileHex: "#9B846C",
    groutHex: "#F2ECE2",
  },
  {
    id: "terracotta",
    label: { tr: "Terracotta", en: "Terracotta" },
    tileHex: "#B55A49",
    groutHex: "#F1EAE0",
  },
  {
    id: "concrete",
    label: { tr: "Mat Beton", en: "Raw Concrete" },
    tileHex: "#94908A",
    groutHex: "#33312E",
  },
];

export const TILE_TABLES: Record<TableModelId, TileTableMeta> = {
  y: {
    id: "y",
    slug: "y-koleksiyon",
    code: "01",
    name: { tr: "Y Sehpa", en: "Y Side Table" },
    subtitle: {
      tr: "Karo yan sehpa · Kitap cepli form",
      en: "Tiled side table · Built-in book pocket",
    },
    dimensions: "40 × 40 × 50 cm",
    tileModule: "10 × 10 cm",
    surfaceNote: {
      tr: "Parlak seramik karo + epoksi derz",
      en: "Glazed ceramic tile + tinted grout",
    },
    defaultFinish: "cobalt",
  },
  h: {
    id: "h",
    slug: "h-koleksiyon",
    code: "02",
    name: { tr: "H Orta Sehpa", en: "H Coffee Table" },
    subtitle: {
      tr: "Karo orta sehpa · Çift katlı raf",
      en: "Tiled coffee table · Recessed shelf",
    },
    dimensions: "80 × 80 × 40 cm",
    tileModule: "10 × 10 cm",
    surfaceNote: {
      tr: "İç raf cepli · Renk ve derz kişiye özel",
      en: "Recessed lower shelf · Custom glaze & grout",
    },
    defaultFinish: "taupe",
  },
};
