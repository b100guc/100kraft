import ig from "@/data/instagram.json";
import { contact, type Language } from "@/data/translations";
import { cn } from "@/lib/utils";
import { h2Class } from "./Sections";

const copy = {
  tr: {
    title: "Atölyede bu ara ne var?",
    lead: "Yeni karolar, dökümden çıkan parçalar, yola çıkan siparişler. En günceli Instagram’da.",
    follow: "@100kraft’ı takip et",
  },
  en: {
    title: "On the bench right now",
    lead: "New tiles, fresh castings, orders on their way. Instagram has the latest.",
    follow: "Follow @100kraft",
  },
};

export function InstagramSection({ lang }: { lang: Language }) {
  const c = copy[lang];
  return (
    <section className="py-20 md:py-28">
      <div className="wrap">
        <h2 className={cn(h2Class, "max-w-[16ch]")}>{c.title}</h2>
        <p className="mt-5 max-w-[34rem] text-lg leading-snug md:text-xl">{c.lead}</p>
        <a
          href={contact.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="link mt-5 inline-block text-lg font-semibold"
        >
          {c.follow}
        </a>
      </div>
      <ul className="mt-10 grid grid-cols-2 gap-[3px] md:mt-14 md:grid-cols-4">
        {ig.posts.map((post) => (
          <li key={post.code}>
            <a href={post.url} target="_blank" rel="noopener noreferrer" className="block">
              <picture>
                <source type="image/avif" srcSet={`/instagram/${post.code}.avif`} />
                <img
                  src={`/instagram/${post.code}.webp`}
                  alt={post.alt[lang]}
                  width={480}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/5] w-full object-cover transition-[filter] duration-300 hover:brightness-110"
                />
              </picture>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
