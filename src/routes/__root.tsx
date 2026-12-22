import {
  Outlet,
  createRootRoute,
  useLocation,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";
import appCss from "../styles.css?url";
import { ButtonLink, buttonClass } from "@/components/site/Button";
import { ConsentBanner } from "@/components/site/ConsentBanner";
import { businessLd } from "@/lib/seo";

function NotFoundComponent() {
  const { pathname } = useLocation();
  const isEn = pathname.startsWith("/en");
  return (
    <div className="wrap flex min-h-screen flex-col justify-center py-20">
      <h1 className="display text-[clamp(2.5rem,8vw,6.5rem)]">
        {isEn ? "This tile is missing." : "Bu karo eksik."}
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted-foreground">
        {isEn
          ? "This page doesn’t exist or has moved."
          : "Aradığınız sayfa yok ya da başka bir adrese taşındı."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={isEn ? "/en" : "/"}>{isEn ? "Home" : "Ana sayfa"}</ButtonLink>
        <ButtonLink href={isEn ? "/en/work" : "/work"} variant="outline">
          {isEn ? "Work" : "İşler"}
        </ButtonLink>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="wrap flex min-h-screen flex-col justify-center py-20">
      <h1 className="display text-[clamp(2.5rem,8vw,6.5rem)]">Sayfa yüklenemedi.</h1>
      <p className="mt-6 max-w-md text-lg text-muted-foreground">
        Bağlantınızı kontrol edip tekrar deneyin ya da ana sayfaya dönün.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className={buttonClass("solid")}
        >
          Tekrar dene
        </button>
        <a href="/" className={buttonClass("outline")}>
          Ana sayfa
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  // Pages only change with a deploy, which empties Vercel's cache. Serving them from the edge
  // spares visitors the trip to the server; browsers still check for a newer page every time.
  headers: () => ({
    "cache-control": "public, max-age=0, must-revalidate",
    "vercel-cdn-cache-control": "max-age=86400, stale-while-revalidate=604800",
  }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#edf0f1" },
      {
        name: "google-site-verification",
        content: "Ppyjaz2wp6BpZ23k_gKUDsabwpb4nDjzzO_v7zsNtVU",
      },
      { name: "author", content: "100KRAFT" },
      { property: "og:site_name", content: "100KRAFT" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ...["latin", "tr"].map((subset) => ({
        rel: "preload",
        href: `/fonts/special-gothic-${subset}.woff2`,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous" as const,
      })),
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({ "@context": "https://schema.org", ...businessLd }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isEn = pathname.startsWith("/en");

  return (
    <html lang={isEn ? "en" : "tr"}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { pathname } = useLocation();
  return (
    <>
      <Outlet />
      <ConsentBanner lang={pathname.startsWith("/en") ? "en" : "tr"} />
    </>
  );
}
