import { useEffect, useState } from "react";
import type { Language } from "@/data/translations";
import { buttonClass } from "@/components/site/Button";
import {
  analyticsEnabled,
  loadAnalytics,
  onOpenConsentSettings,
  readConsent,
  saveConsent,
  type Consent,
} from "@/lib/analytics";

const copy = {
  tr: {
    title: "Çerez tercihi",
    body: "Siteyi geliştirmek için ziyaretleri Google Analytics ile ölçmek istiyoruz. Kabul ederseniz çerez kullanılır ve kullanım verileri Google’a, yurt dışına aktarılır. Tercihinizi sayfanın altından değiştirebilirsiniz.",
    accept: "Kabul et",
    reject: "Reddet",
  },
  en: {
    title: "Cookie choice",
    body: "We’d like to measure visits with Google Analytics to improve the site. If you accept, cookies are used and usage data is sent to Google, outside Türkiye. You can change your choice at the bottom of the page.",
    accept: "Accept",
    reject: "Reject",
  },
};

/** Asks before Google Analytics loads. Renders nothing when no measurement ID is set. */
export function ConsentBanner({ lang }: { lang: Language }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const consent = readConsent();
    if (consent === "granted") loadAnalytics();
    if (consent === null) setOpen(true);
    return onOpenConsentSettings(() => setOpen(true));
  }, []);

  if (!open) return null;

  const c = copy[lang];
  const choose = (consent: Consent) => {
    setOpen(false);
    saveConsent(consent);
  };

  return (
    <section
      aria-label={c.title}
      className="fixed inset-x-3 bottom-3 z-50 rounded-md bg-card p-5 shadow-[0_0_0_3px_var(--background)] sm:right-auto sm:left-5 sm:bottom-5 sm:w-[26rem]"
    >
      <p className="title text-xl">{c.title}</p>
      <p className="mt-2 text-[0.9375rem] leading-snug">{c.body}</p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          className={buttonClass("outline", "flex-1")}
          onClick={() => choose("denied")}
        >
          {c.reject}
        </button>
        <button
          type="button"
          className={buttonClass("outline", "flex-1")}
          onClick={() => choose("granted")}
        >
          {c.accept}
        </button>
      </div>
    </section>
  );
}
