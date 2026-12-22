/**
 * Site analytics: loads Plausible and/or Google Analytics 4 and sends events to them.
 *
 * Which tool runs is decided by build-time env vars (see .env.example). With neither set,
 * no script is requested and trackEvent does nothing.
 */

export type AnalyticsEvent =
  | { name: "start_project_click"; location: string }
  | { name: "project_form_start" }
  | { name: "project_form_submit"; service?: string; stage?: string; hasFiles: boolean }
  | { name: "file_upload"; fileType: string; fileSizeMb: number }
  | { name: "email_click"; address: string; location: string }
  | { name: "store_click"; destination: string; location: string }
  | { name: "configurator_click"; location: string }
  | { name: "project_view"; slug: string; projectName: string }
  | { name: "service_view"; slug: string; title: string };

declare global {
  interface ImportMetaEnv {
    readonly VITE_PLAUSIBLE_SCRIPT_URL?: string;
    readonly VITE_GA_MEASUREMENT_ID?: string;
  }
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: PlausibleFn;
  }
}

interface PlausibleFn {
  (eventName: string, options?: { props: Record<string, unknown> }): void;
  q?: unknown[];
  o?: Record<string, unknown>;
  init?: (options?: Record<string, unknown>) => void;
}

const plausibleSrc = import.meta.env.VITE_PLAUSIBLE_SCRIPT_URL?.trim();
const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();

let loaded = false;

/** Call once in the browser. Both tools count page views themselves, client-side navigation included. */
export function loadAnalytics(): void {
  if (typeof window === "undefined" || loaded) return;
  loaded = true;
  if (plausibleSrc) loadPlausible(plausibleSrc);
  if (gaId) loadGoogleAnalytics(gaId);
}

function addScript(src: string): void {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

// Plausible's own install snippet: queue calls until the script arrives.
function loadPlausible(src: string): void {
  const plausible: PlausibleFn = (...args) => {
    (plausible.q = plausible.q || []).push(args);
  };
  plausible.init = (options) => {
    plausible.o = options || {};
  };
  window.plausible = plausible;
  plausible.init();
  addScript(src);
}

function loadGoogleAnalytics(id: string): void {
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  window.gtag = function () {
    // gtag.js only understands the Arguments object, not a plain array.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  // No cookies until the visitor agrees. A consent banner would call
  // gtag("consent", "update", { analytics_storage: "granted" }).
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", id);
  addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
}

export function trackEvent(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;

  if (import.meta.env.DEV) {
    console.debug("[Analytics Event]", event.name, event);
  }

  if (typeof window.gtag === "function") {
    const { name, ...params } = event;
    window.gtag("event", name, params);
  }

  if (typeof window.plausible === "function") {
    const { name, ...params } = event;
    window.plausible(name, { props: params });
  }
}
