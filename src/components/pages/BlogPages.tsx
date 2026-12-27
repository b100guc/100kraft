import { Link } from "@tanstack/react-router";
import { posts, type BlogPost, type FullBlogPost } from "@/data/blog";
import { services } from "@/data/services";
import { localePath } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/site/Button";
import { ContactBlock, SiteLayout } from "@/components/site/Layout";
import { Picture } from "@/components/site/Picture";
import { ReadingProgress, Toc } from "@/components/site/Reading";
import { BackLink, h2Class, PageHeader } from "@/components/site/Sections";

const dateFmt = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function PostCard({ post, large = false }: { post: BlogPost; large?: boolean }) {
  return (
    <Link
      to={`/blog/${post.slug}` as string}
      className={cn("group block", large && "lg:grid lg:grid-cols-12 lg:items-end lg:gap-8")}
    >
      <Picture
        image={post.cover}
        alt={post.coverAlt}
        priority={large}
        sizes={
          large
            ? "(min-width: 1024px) 66vw, 100vw"
            : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        }
        className={cn("aspect-[4/3] overflow-hidden rounded-md bg-tile", large && "lg:col-span-8")}
      />
      <div className={cn("mt-4", large && "lg:col-span-4 lg:mt-0")}>
        <h3
          className={cn(
            "title underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-current",
            large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl",
          )}
        >
          {post.title}
        </h3>
        <p
          className={cn(
            "mt-2 max-w-[60ch] text-muted-foreground",
            large ? "text-lg" : "line-clamp-3",
          )}
        >
          {post.description}
        </p>
        <p className="mt-2 text-muted-foreground">{post.minutes} dakikalık okuma</p>
      </div>
    </Link>
  );
}

export function BlogIndexPage() {
  const [first, ...rest] = posts;
  return (
    <SiteLayout lang="tr">
      <PageHeader
        title="Blog"
        lead="Karo mobilya, malzeme seçimi, baskı teknikleri, kalıp ve döküm üzerine atölyede öğrendiklerimiz."
      />
      <section className="wrap pb-20 md:pb-28">
        <h2 className="sr-only">Yazılar</h2>
        {first && <PostCard post={first} large />}
        <div className="mt-14 grid gap-x-5 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-3">
          {rest.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>
      <ContactBlock lang="tr" />
    </SiteLayout>
  );
}

export function BlogPostPage({ post }: { post: FullBlogPost }) {
  const related = services.filter((s) => s.posts.includes(post.slug));
  const others = posts.filter((p) => p.slug !== post.slug);
  const more = [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, 3);
  const isTile = post.category === "Karo";

  return (
    <SiteLayout lang="tr">
      <ReadingProgress target="post-body" />
      <article className="pt-28 md:pt-40">
        <header className="wrap">
          <BackLink href="/blog" label="Tüm yazılar" className="mb-5" />
          <h1 className="display max-w-[20ch] text-[clamp(2.1rem,5.6vw,5.25rem)] break-words">
            {post.title}
          </h1>
          <p className="mt-6 max-w-[38rem] text-xl leading-snug md:text-2xl">{post.description}</p>
          <p className="mt-5 text-muted-foreground">
            <time dateTime={post.date}>{dateFmt.format(new Date(post.date))}</time>, {post.minutes}{" "}
            dakikalık okuma
          </p>
          <Picture
            image={post.cover}
            alt={post.coverAlt}
            sizes="100vw"
            priority
            className="mt-10 aspect-[16/9] overflow-hidden rounded-md bg-tile"
          />
        </header>

        <div id="post-body" className="wrap grid gap-12 py-14 md:py-20 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <nav className="sticky top-28" aria-label="İçindekiler">
              <p className="title text-xl">Bu yazıda</p>
              <Toc items={post.toc} />
            </nav>
          </aside>

          <div className="min-w-0 max-w-[44rem] lg:col-span-8 lg:col-start-5">
            <div className="prose-kraft" dangerouslySetInnerHTML={{ __html: post.html }} />

            <div className="on-glaze mt-14 rounded-md p-6 md:p-9">
              <p className="title text-2xl md:text-3xl">
                {isTile ? "Kendi karo sehpanızı tasarlayın" : "Benzer bir parça mı düşünüyorsunuz?"}
              </p>
              <p className="mt-3 text-lg leading-snug">
                {isTile
                  ? "Formu, ölçüyü, karoyu ve derzi 3D olarak seçin, tasarımı bize gönderin."
                  : "Eskizinizi gönderin, nasıl yapılacağını birlikte konuşalım."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {isTile ? (
                  <ButtonLink
                    href="/kendin-yap"
                    variant="sun"
                    onClick={() =>
                      trackEvent({ name: "configurator_click", location: `blog_${post.slug}` })
                    }
                  >
                    Kendin Yap’ı aç
                  </ButtonLink>
                ) : (
                  <ButtonLink href="/start-project" variant="sun">
                    Proje başlat
                  </ButtonLink>
                )}
                {related.map((s) => (
                  <ButtonLink
                    key={s.slug}
                    href={localePath("tr", `/services/${s.slug}`)}
                    variant="outline"
                  >
                    {s.title.tr}
                  </ButtonLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      </article>

      <section className="bg-card">
        <div className="wrap py-20 md:py-28">
          <h2 className={h2Class}>Diğer yazılar</h2>
          <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
