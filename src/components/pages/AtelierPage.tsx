import { storeProducts } from "@/data/projects";
import { siteContent, type Language } from "@/data/translations";
import { Clip } from "@/components/site/Clip";
import { InstagramSection } from "@/components/site/Instagram";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { h2Class, PageHeader } from "@/components/site/Sections";

const copy = {
  tr: {
    storyTitle: "Tasarım ve üretim aynı atölyede.",
    story: [
      "Çizimi, 3D baskıyı, kalıbı, dökümü ve boyayı kendimiz yapıyoruz.",
      "Karo sehpalar, duvar panelleri, ejderha figürleri, lambalar ve NFC künyeler burada yapılıyor. Dışarıdan gelen işleri de aynı tezgâhta yapıyoruz.",
    ],
    facts: [
      ["Konum", "Antalya, Türkiye"],
      ["Ekip", "Burak Yüzgüç, Selin Minta"],
      ["Mağaza", `${storeProducts.length} ürün, store.100kraft.com`],
      ["Özel üretim", "Ölçü, renk ve kişiye özel model"],
    ],
    teamTitle: "Ekip",
    teamLead:
      "100KRAFT’ı iki endüstriyel tasarımcı yürütüyor. Çizimden kalıba, her işin başında onlar var.",
  },
  en: {
    storyTitle: "Design and production share one workshop.",
    story: [
      "We do the drawing, 3D printing, moulds, casting and painting ourselves.",
      "Tiled tables, wall panels, dragon figures, lamps and NFC tags are made here. If you have another part in mind, we work on it at the same bench.",
    ],
    facts: [
      ["Location", "Antalya, Turkey"],
      ["Team", "Burak Yüzgüç, Selin Minta"],
      ["Store", `${storeProducts.length} products, store.100kraft.com`],
      ["Made to order", "Size, colour and personalised models"],
    ],
    teamTitle: "The team",
    teamLead:
      "100KRAFT is run by two industrial designers. From the first sketch to the mould, they’re on every job.",
  },
};

const TEAM = [
  {
    name: "Burak Yüzgüç",
    photo: "burak",
    instagram: "burakyuzguc",
    school: {
      tr: "Yeditepe Üniversitesi, Endüstriyel Tasarım",
      en: "Yeditepe University, Industrial Design",
    },
  },
  {
    name: "Selin Minta",
    photo: "selin",
    instagram: "selinminta",
    school: {
      tr: "Selçuk Üniversitesi, Endüstriyel Tasarım",
      en: "Selçuk University, Industrial Design",
    },
  },
];

/** What each bench does, next to footage of it. */
const BENCH = [
  {
    clip: "cizim",
    title: { tr: "Tasarım", en: "Design" },
    body: {
      tr: "Eskizden, fotoğraftan ya da kırık parçadan üretime hazır 3D model.",
      en: "From a sketch, a photo or a broken part to a 3D model ready for production.",
    },
  },
  {
    clip: "kesim",
    title: { tr: "Kesim ve baskı", en: "Cutting and printing" },
    body: {
      tr: "MDF gövdeler CNC’de kesiliyor; PLA, PETG ve esnek parçalar 3D yazıcıda basılıyor.",
      en: "MDF bodies are cut on the CNC; PLA, PETG and flexible parts are 3D printed.",
    },
  },
  {
    clip: "dokum",
    title: { tr: "Kalıp ve döküm", en: "Moulds and casting" },
    body: {
      tr: "Basılı modelden silikon kalıp alıp beton ve reçine döküyoruz.",
      en: "We take silicone moulds from printed masters and cast concrete and resin.",
    },
  },
  {
    clip: "kurt",
    title: { tr: "Zımpara ve boya", en: "Sanding and paint" },
    body: {
      tr: "Parçalar elde temizleniyor, zımparalanıyor, boyanıyor.",
      en: "Parts are cleaned, sanded and painted by hand.",
    },
  },
];

export function AtelierPage({ lang }: { lang: Language }) {
  const t = siteContent[lang].atelier;
  const c = copy[lang];

  return (
    <SiteLayout lang={lang}>
      <PageHeader title={t.title} lead={t.lead} />

      <ul className="grid grid-cols-2 gap-x-[3px] gap-y-10 lg:grid-cols-4">
        {BENCH.map((b) => (
          <li key={b.clip}>
            <Clip name={b.clip} label={b.title[lang]} className="aspect-[4/5] w-full" />
            <div className="px-4 pt-4 md:px-6">
              <h2 className="title text-xl md:text-2xl">{b.title[lang]}</h2>
              <p className="mt-2 max-w-[30ch] leading-snug">{b.body[lang]}</p>
            </div>
          </li>
        ))}
      </ul>

      <section className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12">
        <h2 className={`${h2Class} max-w-[12ch] lg:col-span-6`}>{c.storyTitle}</h2>
        <div className="lg:col-span-6">
          {c.story.map((p) => (
            <p key={p.slice(0, 20)} className="mb-5 max-w-[56ch] text-lg md:text-xl">
              {p}
            </p>
          ))}
          <dl className="mt-10 border-t border-border">
            {c.facts.map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[7rem_1fr] gap-4 border-b border-border py-3 md:grid-cols-[9rem_1fr]"
              >
                <dt className="font-semibold">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="on-glaze">
        <div className="wrap py-20 md:py-28">
          <h2 className={h2Class}>{c.teamTitle}</h2>
          <p className="mt-5 max-w-[34rem] text-lg leading-snug md:text-xl">{c.teamLead}</p>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2">
            {TEAM.map((m) => (
              <li key={m.name} className="flex flex-wrap items-center gap-6">
                <picture>
                  <source type="image/avif" srcSet={`/team/${m.photo}.avif`} />
                  <img
                    src={`/team/${m.photo}.webp`}
                    alt={m.name}
                    width={150}
                    height={150}
                    loading="lazy"
                    className="h-32 w-32 rounded-md object-cover"
                  />
                </picture>
                <div>
                  <h3 className="title text-2xl md:text-3xl">{m.name}</h3>
                  <p className="mt-1">{m.school[lang]}</p>
                  <a
                    href={`https://www.instagram.com/${m.instagram}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link mt-3 inline-block font-semibold"
                  >
                    @{m.instagram}
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <InstagramSection lang={lang} />
      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}
