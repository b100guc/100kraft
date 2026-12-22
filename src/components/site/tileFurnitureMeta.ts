import type { Language } from "@/data/translations";
import type { GlazeFinishId, TableModelId } from "./tileVoxels";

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
  kind: Localized;
  name: Localized;
  dimensions: string;
  defaultFinish: GlazeFinishId;
}

export const TILE_FINISHES: TileFinishMeta[] = [
  {
    id: "cobalt",
    label: { tr: "Kobalt", en: "Cobalt" },
    tileHex: "#183563",
    groutHex: "#F4EFE6",
  },
  {
    id: "taupe",
    label: { tr: "Vizon", en: "Taupe" },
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
    label: { tr: "Beton", en: "Concrete" },
    tileHex: "#94908A",
    groutHex: "#33312E",
  },
];

export const TILE_TABLES: Record<TableModelId, TileTableMeta> = {
  y: {
    id: "y",
    slug: "y-koleksiyon",
    kind: { tr: "Yan sehpa", en: "Side table" },
    name: { tr: "Y Koleksiyon", en: "Y Collection" },
    dimensions: "40 × 40 × 50 cm",
    defaultFinish: "cobalt",
  },
  h: {
    id: "h",
    slug: "h-koleksiyon",
    kind: { tr: "Orta sehpa", en: "Coffee table" },
    name: { tr: "H Koleksiyon", en: "H Collection" },
    dimensions: "80 × 80 × 40 cm",
    defaultFinish: "taupe",
  },
};
