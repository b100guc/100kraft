/**
 * Site analytics: Google Analytics 4, loaded only after the visitor accepts the consent banner
 * (src/components/site/ConsentBanner.tsx).
 *
 * The measurement ID comes from VITE_GA_MEASUREMENT_ID at build time (see .env.example). Without it
 * there is no banner, no script is requested and trackEvent does nothing.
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
    readonly VITE_GA_MEASUREMENT_ID?: string;
  }
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
export const analyticsEnabled = Boolean(gaId);

export type Consent = "granted" | "denied";
const CONSENT_KEY = "analytics-consent";
const OPEN_EVENT = "analytics-consent-open";

export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null; // storage blocked: ask again on the next visit
  }
}

export function saveConsent(consent: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, consent);
  } catch {
    // storage blocked: the choice still applies to this page load
  }
  if (consent === "granted") {
    loadAnalytics();
  } else if (window.gtag) {
    // Consent withdrawn: clear GA's cookies and reload so its script is gone from the page.
    window.gtag("consent", "update", { analytics_storage: "denied" });
    deleteAnalyticsCookies();
    window.location.reload();
  }
}

/** Reopens the consent banner, for the footer link. */
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenConsentSettings(listener: () => void): () => void {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}

/** Loads GA4 once. GA4 counts page views itself, client-side navigation included. */
export function loadAnalytics(): void {
  if (!gaId || window.gtag) return;
  const dataLayer = (window.dataLayer = window.dataLayer || []);
  window.gtag = function () {
    // gtag.js only understands the Arguments object, not a plain array.
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments);
  };
  // The banner asks about measurement only, so advertising use stays off.
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", gaId);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.appendChild(script);
}

function deleteAnalyticsCookies(): void {
  // GA sets its cookies on the widest domain it can, so try the host and each parent.
  const labels = window.location.hostname.split(".");
  const domains = ["", ...labels.map((_, i) => `; domain=.${labels.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0] ?? "";
    if (!name.startsWith("_ga")) continue;
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

export function trackEvent(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;

  if (import.meta.env.DEV) {
    console.debug("[Analytics Event]", event.name, event);
  }

  if (window.gtag) {
    const { name, ...params } = event;
    window.gtag("event", name, params);
  }
}
