import { Link } from "@tanstack/react-router";
import { postsBySlugs } from "@/data/blog";
import { projects } from "@/data/projects";
import type { ServiceItem } from "@/data/services";
import { localePath, siteContent, type Language } from "@/data/translations";
import { PostCard } from "@/components/pages/BlogPages";
import { ButtonLink } from "@/components/site/Button";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { ProjectCard } from "@/components/site/ProjectCard";
import {
  FaqList,
  FaqSection,
  h2Class,
  PageHeader,
  ProcessSection,
  ServiceList,
  Steps,
} from "@/components/site/Sections";

const copy = {
  tr: {
    lead: "Bir eskizle, hazır bir STL dosyasıyla ya da kırık bir parçayla gelebilirsiniz. Gerisini atölyede birlikte yapıyoruz.",
    startTitle: "Hangisi size benziyor?",
    starts: [
      {
        title: "Bir fikrim var",
        body: "Henüz çizim yok, sadece ne yapması gerektiğini biliyorum.",
        slug: "product-design",
      },
      {
        title: "Dosyam hazır",
        body: "STL ya da STEP elimde, basılıp bitirilmesi lazım.",
        slug: "3d-printing",
      },
      {
        title: "Kırık bir parçam var",
        body: "Yedeği satılmıyor, aynısını ya da daha iyisini istiyorum.",
        slug: "3d-design-cad",
      },
      {
        title: "Çok adet lazım",
        body: "Aynı parçadan onlarca tane; döküm mü, baskı mı?",
        slug: "mold-design",
      },
    ],
    includes: "Neler dahil",
    forWhom: "Kimler için",
    steps: "Nasıl ilerliyor?",
    deliverables: "Ne teslim alıyorsunuz",
    faq: "Sık sorulanlar",
    examples: "Bu hizmetle yapılanlar",
    reading: "İlgili yazılar",
    other: "Diğer hizmetler",
    back: "Tüm hizmetler",
    cta: "Projenizi anlatın",
  },
  en: {
    lead: "Come with a sketch, a finished STL or a broken part. We do the rest together in the workshop.",
    startTitle: "Which one sounds like you?",
    starts: [
      {
        title: "I have an idea",
        body: "No drawings yet, just what it should do.",
        slug: "product-design",
      },
      {
        title: "My file is ready",
        body: "I have an STL or STEP that needs printing and finishing.",
        slug: "3d-printing",
      },
      {
        title: "Something broke",
        body: "No spare is sold; I want the same part, or a better one.",
        slug: "3d-design-cad",
      },
      {
        title: "I need many",
        body: "Dozens of the same part: casting or printing?",
        slug: "mold-design",
      },
    ],
    includes: "What’s included",
    forWhom: "Who it’s for",
    steps: "How it goes",
    deliverables: "What you receive",
    faq: "Common questions",
    examples: "Made with this service",
    reading: "Further reading (Turkish)",
    other: "Other services",
    back: "All services",
    cta: "Tell us about your project",
  },
};

export function ServicesIndexPage({ lang }: { lang: Language }) {
  const c = copy[lang];
  return (
    <SiteLayout lang={lang}>
      <PageHeader title={siteContent[lang].services.title} lead={c.lead} />
      <section className="wrap pb-20 md:pb-28">
        <ServiceList lang={lang} />
      </section>

      <section className="bg-card">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12">
          <h2 className={`${h2Class} lg:col-span-5`}>{c.startTitle}</h2>
          <ul className="lg:col-span-7">
            {c.starts.map((s) => (
              <li key={s.title} className="border-b border-border first:border-t">
                <Link
                  to={localePath(lang, `/services/${s.slug}`)}
                  className="group grid gap-1 py-5 md:grid-cols-2 md:items-baseline md:gap-6"
                >
                  <span className="title text-2xl underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current md:text-[1.75rem]">
                    {s.title}
                  </span>
                  <span className="text-lg leading-snug">{s.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProcessSection lang={lang} />
      <FaqSection lang={lang} />
      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="title text-2xl">{title}</h2>
      <ul className="mt-4 border-t border-border">
        {items.map((item) => (
          <li key={item} className="border-b border-border py-3 text-lg leading-snug">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServiceDetailPage({ lang, service }: { lang: Language; service: ServiceItem }) {
  const c = copy[lang];
  const examples = projects.filter((p) => p.services.includes(service.slug)).slice(0, 3);
  const reading = postsBySlugs(service.posts).slice(0, 3);

  return (
    <SiteLayout lang={lang}>
      <PageHeader
        back={{ href: localePath(lang, "/services"), label: c.back }}
        title={service.title[lang]}
        lead={service.short[lang]}
      />

      <section className="wrap pb-20 md:pb-28">
        <p className="max-w-[62ch] text-lg md:text-xl">{service.intro[lang]}</p>
        <ButtonLink href={localePath(lang, "/start-project")} className="mt-8">
          {c.cta}
        </ButtonLink>
        <div className="mt-16 grid gap-x-8 gap-y-12 md:mt-24 lg:grid-cols-3">
          <ListBlock title={c.includes} items={service.includes[lang]} />
          <ListBlock title={c.deliverables} items={service.deliverables[lang]} />
          <ListBlock title={c.forWhom} items={service.forWhom[lang]} />
        </div>
      </section>

      <Steps
        title={c.steps}
        steps={service.steps.map((s) => ({ title: s.title[lang], body: s.body[lang] }))}
      />

      {examples.length > 0 && (
        <section className="wrap py-20 md:py-28">
          <h2 className={h2Class}>{c.examples}</h2>
          <div
            className={`mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 ${examples.length === 3 ? "lg:grid-cols-3" : ""}`}
          >
            {examples.map((p) => (
              <ProjectCard key={p.slug} project={p} lang={lang} />
            ))}
          </div>
        </section>
      )}

      <section className="bg-card">
        <div className="wrap grid gap-8 py-20 md:py-28 lg:grid-cols-12">
          <h2 className={`${h2Class} lg:col-span-5`}>{c.faq}</h2>
          <div className="lg:col-span-7">
            <FaqList items={service.faq.map((f) => ({ q: f.q[lang], a: f.a[lang] }))} />
          </div>
        </div>
      </section>

      {reading.length > 0 && (
        <section className="wrap pt-20 md:pt-28">
          <h2 className={h2Class}>{c.reading}</h2>
          <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {reading.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <section className="wrap py-20 md:py-28">
        <h2 className={h2Class}>{c.other}</h2>
        <div className="mt-10">
          <ServiceList lang={lang} exclude={service.slug} />
        </div>
      </section>

      <ContactBlock lang={lang} />
    </SiteLayout>
  );
}
