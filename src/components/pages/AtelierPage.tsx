import { storeProducts } from "@/data/projects";
import { siteContent, type Language } from "@/data/translations";
import { Clip } from "@/components/site/Clip";
import { InstagramSection } from "@/components/site/Instagram";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { h2Class, PageHeader } from "@/components/site/Sections";

const copy = {
  tr: {
    storyTitle: "Burada çizilen, burada üretilir.",
    story: [
      "Masada bir bilgisayar, yanında yazıcılar, rafta silikon kalıplar ve dökümü bekleyen beton. Bir parça ilk çizgisinden kutuya girene kadar bu odadan çıkmıyor.",
      "Karo sehpalar, duvar panelleri, ejderha figürleri, lambalar ve NFC künyeler burada yapılıyor. Aklında başka bir parça olanlar için de aynı tezgâhta çalışıyoruz.",
    ],
    benchTitle: "Tezgâhta neler var?",
    bench: [
      {
        title: "Tasarım masası",
        body: "Parametrik ve organik 3D modelleme. Eskizden, fotoğraftan ya da kırık parçadan baskıya hazır dosyaya.",
      },
      {
        title: "Yazıcılar",
        body: "FDM 3D baskı; PLA, PETG ve esnek malzemelerle tek parçadan küçük seriye.",
      },
      {
        title: "Kalıp ve döküm",
        body: "Basılı ana modellerden silikon kalıp; beton ve reçine döküm.",
      },
      {
        title: "Son işlem ve paket",
        body: "Destek temizliği, zımpara, boya ve montaj. Sonra kargoya hazır paketleme.",
      },
    ],
    principlesTitle: "Nasıl çalışıyoruz?",
    principles: [
      {
        title: "Önce numune",
        body: "Hiçbir şey ekranda onaylanmaz. Onay, elde tutulan bir numuneyle verilir.",
      },
      {
        title: "Elde biter",
        body: "Baskıdan çıkan her parça temizlenir, kontrol edilir; gerekiyorsa zımparalanır ve boyanır.",
      },
      {
        title: "Açık konuşuruz",
        body: "Bir iş için doğru yer biz değilsek, ya da başka bir yöntem daha mantıklıysa bunu söyleriz.",
      },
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
    storyTitle: "Drawn here, made here.",
    story: [
      "A computer on the desk, printers beside it, silicone moulds on the shelf and concrete waiting to be cast. A part does not leave this room between its first line and its box.",
      "Tiled tables, wall panels, dragon figures, lamps and NFC tags are made here. If you have another part in mind, we work on it at the same bench.",
    ],
    benchTitle: "What’s on the bench",
    bench: [
      {
        title: "Design desk",
        body: "Parametric and organic 3D modelling. From a sketch, a photo or a broken part to a print-ready file.",
      },
      {
        title: "Printers",
        body: "FDM 3D printing in PLA, PETG and flexible materials, from one part to a small batch.",
      },
      {
        title: "Moulds and casting",
        body: "Silicone moulds from printed masters; concrete and resin casting.",
      },
      {
        title: "Finishing and packing",
        body: "Support removal, sanding, paint and assembly. Then packed, ready to ship.",
      },
    ],
    principlesTitle: "How we work",
    principles: [
      {
        title: "Sample first",
        body: "Nothing is approved on screen. Approval comes with a sample in your hand.",
      },
      {
        title: "Finished by hand",
        body: "Every printed part is cleaned and checked, then sanded and painted where needed.",
      },
      {
        title: "Straight talk",
        body: "If we’re not the right place for a job, or another process makes more sense, we say so.",
      },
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

const CLIPS = [
  { name: "cizim", label: { tr: "Ekranda sehpa çizimi", en: "Drawing a table on screen" } },
  { name: "kesim", label: { tr: "Gövde parçalarının kesimi", en: "Cutting the body panels" } },
  { name: "dokum", label: { tr: "Döküm için karışım hazırlanıyor", en: "Mixing for a casting" } },
  { name: "kurt", label: { tr: "Kurt büstü elde boyanıyor", en: "Hand-painting a wolf bust" } },
];

export function AtelierPage({ lang }: { lang: Language }) {
  const t = siteContent[lang].atelier;
  const c = copy[lang];

  return (
    <SiteLayout lang={lang}>
      <PageHeader title={t.title} lead={t.lead} />

      <div className="grid grid-cols-2 gap-[3px] lg:grid-cols-4">
        {CLIPS.map((clip) => (
          <Clip
            key={clip.name}
            name={clip.name}
            label={clip.label[lang]}
            className="aspect-[4/5] w-full"
          />
        ))}
      </div>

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

      <section className="wrap py-20 md:py-28">
        <h2 className={h2Class}>{c.benchTitle}</h2>
        <ul className="mt-10 grid gap-[3px] sm:grid-cols-2 lg:grid-cols-4">
          {c.bench.map((b) => (
            <li key={b.title} className="rounded-md bg-card p-6 lg:min-h-72">
              <h3 className="title text-2xl">{b.title}</h3>
              <p className="mt-3">{b.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-card">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12">
          <h2 className={`${h2Class} lg:col-span-5`}>{c.principlesTitle}</h2>
          <ul className="lg:col-span-7">
            {c.principles.map((p) => (
              <li
                key={p.title}
                className="grid gap-1 border-b border-border py-5 first:border-t md:grid-cols-2 md:items-baseline md:gap-6"
              >
                <h3 className="title text-2xl">{p.title}</h3>
                <p className="text-lg leading-snug">{p.body}</p>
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
