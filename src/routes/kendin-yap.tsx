import { createFileRoute } from "@tanstack/react-router";

// "Kendin Yap" — the 3D tile-furniture configurator.
// It is a separate Vite app (github.com/gokmency/100kraft-tiles) built into
// public/kendin-yap/ and shown full-screen here so the page keeps a clean URL.
// To update it: in 100kraft-tiles run
//   npx vite build --base /kendin-yap/ --outDir <this repo>/public/kendin-yap --emptyOutDir
const TITLE = "Kendin Yap — Karo Mobilyanı 3D Tasarla | 100KRAFT";
const DESCRIPTION =
  "Form, ölçü, karo rengi, derz ve desen seç; el yapımı karo sehpanı 3D tasarla, odanda önizle ve 100KRAFT atölyesinden teklif al.";

export const Route = createFileRoute("/kendin-yap")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.100kraft.com/kendin-yap" },
      { property: "og:image", content: "https://www.100kraft.com/og-image.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.100kraft.com/kendin-yap" }],
  }),
  component: KendinYapPage,
});

function KendinYapPage() {
  return (
    <main className="fixed inset-0 bg-[#d9eefc]">
      <h1 className="sr-only">Kendin Yap — Karo Mobilyanı 3D Tasarla</h1>
      <iframe
        src="/kendin-yap/index.html"
        title="100KRAFT Karo Stüdyo — Kendin Yap"
        className="h-full w-full border-0"
        allow="camera; clipboard-write; fullscreen; xr-spatial-tracking"
      />
    </main>
  );
}
