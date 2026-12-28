export type Language = "en" | "tr";

export const contact = {
  email: "burak@100kraft.com",
  phone: "+90 545 590 25 06",
  whatsapp: "https://wa.me/905455902506",
  instagram: "https://www.instagram.com/100kraft/",
  studio: "https://studio.100kraft.com",
  store: "https://store.100kraft.com",
};

/** Builds a path for the given language: "/work" -> "/en/work" for English. */
export function localePath(lang: Language, path: string): string {
  if (lang === "tr") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

export const siteContent = {
  tr: {
    nav: {
      work: "İşler",
      services: "Hizmetler",
      atelier: "Hakkımızda",
      blog: "Blog",
      store: "Mağaza",
      studio: "Stüdyo",
      startProject: "Proje başlat",
      diy: "Kendin Yap",
      menu: "Menü",
      close: "Kapat",
      skip: "İçeriğe geç",
    },
    hero: {
      title: "Karo karo, elde yapılan mobilya.",
      lead: "Her sehpa siparişle, Antalya’daki atölyemizde yapılıyor. Karo rengini, derzini ve ölçüsünü siz seçiyorsunuz.",
      cta: "Kendi sehpanı tasarla",
      secondary: "WhatsApp’tan fiyat al",
      whatsappText: "Merhaba, karo sehpalar hakkında bilgi ve fiyat almak istiyorum.",
    },
    services: {
      title: "Hizmetler",
    },
    work: {
      title: "İşler",
      lead: "Kendi tasarladığımız ve atölyede ürettiğimiz her şey. Sehpalar siparişle yapılıyor, diğerleri mağazada.",
      all: "Tüm işler",
    },
    atelier: {
      title: "Hakkımızda",
      lead: "100KRAFT, iki endüstriyel tasarımcının Antalya’daki tasarım ve üretim atölyesi.",
    },
    process: {
      title: "Bizimle çalışmak nasıl ilerliyor?",
      steps: [
        {
          title: "Konuşuyoruz",
          body: "Parça ne işe yarayacak, nerede duracak, kaç tane lazım? Bunları netleştirip teklif yazıyoruz.",
        },
        {
          title: "Çiziyoruz",
          body: "Eskizi 3D modele çeviriyoruz. Ölçüyü, birleşimi ve nasıl üretileceğini baştan düşünüyoruz.",
        },
        {
          title: "Numune yapıyoruz",
          body: "İlk numuneyi elinize alıp deniyorsunuz. Düzeltilecek bir şey varsa yenisini yapıyoruz.",
        },
        {
          title: "Üretiyoruz",
          body: "Zımpara, boya, montaj ya da kalıp ve döküm. Teslim ettiğimiz parça onayladığınız numunenin aynısı.",
        },
      ],
    },
    contact: {
      title: "Ne yaptırmak istiyorsunuz?",
      lead: "Bir eskiz, bir fotoğraf ya da iki cümle yeter. İki iş günü içinde nasıl yapılacağını ve yaklaşık bütçesini yazıyoruz.",
      cta: "Proje başlat",
      whatsapp: "WhatsApp’tan yaz",
      location: "Antalya, Türkiye",
    },
    footer: {
      top: "Başa dön",
      by: "Site: Grainz Digital",
    },
  },
  en: {
    nav: {
      work: "Work",
      services: "Services",
      atelier: "About",
      blog: "Journal",
      store: "Store",
      studio: "Studio",
      startProject: "Start a project",
      diy: "Make Your Own",
      menu: "Menu",
      close: "Close",
      skip: "Skip to content",
    },
    hero: {
      title: "Furniture built by hand, tile by tile.",
      lead: "Every table is made to order in our Antalya workshop. You choose the tile colour, the grout and the size.",
      cta: "Design your own table",
      secondary: "Get a price on WhatsApp",
      whatsappText: "Hi, I'd like to ask about your tiled tables and their prices.",
    },
    services: {
      title: "Services",
    },
    work: {
      title: "Work",
      lead: "Everything we design and make in the workshop. Tables are built to order; the rest is in the store.",
      all: "All work",
    },
    atelier: {
      title: "About",
      lead: "100KRAFT is the design and fabrication workshop of two industrial designers in Antalya, Turkey.",
    },
    process: {
      title: "What working with us looks like",
      steps: [
        {
          title: "We talk",
          body: "What does the part do, where will it live, how many do you need? We settle that and write a quote.",
        },
        {
          title: "We draw",
          body: "Your sketch becomes a 3D model, with size, joints and the way it will be made worked out early.",
        },
        {
          title: "We sample",
          body: "You hold and test the first sample. If something needs fixing, we make another.",
        },
        {
          title: "We make",
          body: "Sanding, paint and assembly, or moulds and casting. What you receive matches the sample you approved.",
        },
      ],
    },
    contact: {
      title: "What would you like made?",
      lead: "A sketch, a photo or two sentences is enough. Within two working days we write back with how we would make it and a rough budget.",
      cta: "Start a project",
      whatsapp: "Message on WhatsApp",
      location: "Antalya, Turkey",
    },
    footer: {
      top: "Back to top",
      by: "Site by Grainz Digital",
    },
  },
};

/** WhatsApp link that opens with a message already written. */
export function whatsappLink(text: string): string {
  return `${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
