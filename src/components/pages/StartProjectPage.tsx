import { useState, type FormEvent } from "react";
import { services } from "@/data/services";
import { contact, type Language } from "@/data/translations";
import { trackEvent } from "@/lib/analytics";
import type { ContactInput } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { buttonClass, ButtonLink } from "@/components/site/Button";
import { SiteLayout } from "@/components/site/Layout";
import { PageHeader } from "@/components/site/Sections";

const copy = {
  tr: {
    title: "Proje başlat",
    lead: "Ne yaptırmak istediğinizi birkaç cümleyle yazın. İki iş günü içinde cevap veriyoruz.",
    name: "Ad soyad",
    email: "E-posta",
    phone: "Telefon (isteğe bağlı)",
    need: "Neye ihtiyacınız var?",
    message: "Projeyi anlatın",
    messageHint: "Ne yapmak istiyorsunuz, kaç adet, ne zamana?",
    submit: "Mesajı gönder",
    sending: "Gönderiliyor…",
    done: "Teşekkürler, mesajınız ulaştı. İki iş günü içinde dönüyoruz.",
    note: "Dosya göndermek isterseniz (eskiz, fotoğraf, CAD) cevabımıza ekleyebilir ya da doğrudan e-postayla yollayabilirsiniz.",
    or: "ya da",
    whatsapp: "WhatsApp’tan yaz",
    required: "Lütfen adınızı, e-postanızı ve kısa bir açıklama yazın.",
    sent: "E-posta uygulamanız açıldı. Açılmadıysa doğrudan yazın:",
    subject: "Proje talebi",
    labels: { name: "Ad", email: "E-posta", phone: "Telefon", need: "İhtiyaç" },
    nextTitle: "Sonra ne oluyor?",
    next: [
      "Mesajınızı okuyoruz, gerekirse birkaç soru soruyoruz.",
      "İki iş günü içinde nasıl yapılacağını ve yaklaşık bütçesini yazıyoruz.",
      "Onaylarsanız ilk numuneyi yapıyoruz.",
    ],
    direct: "Doğrudan yazın ya da arayın",
  },
  en: {
    title: "Start a project",
    lead: "Tell us in a few sentences what you want made. We reply within two working days.",
    name: "Full name",
    email: "Email",
    phone: "Phone (optional)",
    need: "What do you need?",
    message: "About the project",
    messageHint: "What are you making, how many, by when?",
    submit: "Send message",
    sending: "Sending…",
    done: "Thanks, your message is in. We reply within two working days.",
    note: "Got files (sketches, photos, CAD)? Attach them to your reply or email them directly.",
    or: "or",
    whatsapp: "Message on WhatsApp",
    required: "Please add your name, email and a short description.",
    sent: "Your email app should have opened. If not, write to us directly:",
    subject: "Project enquiry",
    labels: { name: "Name", email: "Email", phone: "Phone", need: "Need" },
    nextTitle: "What happens next?",
    next: [
      "We read your message and ask a few questions if needed.",
      "Within two working days we write back with how we would make it and a rough budget.",
      "If you approve, we start with a first sample.",
    ],
    direct: "Write or call directly",
  },
};

const field =
  "mt-2 block w-full rounded-md border-[1.5px] border-transparent bg-card px-4 py-3 text-lg font-normal outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground";

export function StartProjectPage({ lang }: { lang: Language }) {
  const c = copy[lang];
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "mailto">("idle");

  const toggle = (slug: string) =>
    setSelected((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.website) return; // honeypot
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError(c.required);
      return;
    }
    setError(null);

    const needs = services.filter((s) => selected.includes(s.slug)).map((s) => s.title[lang]);
    const details = [
      `${c.labels.name}: ${form.name}`,
      `${c.labels.email}: ${form.email}`,
      form.phone ? `${c.labels.phone}: ${form.phone}` : null,
      needs.length > 0 ? `${c.labels.need}: ${needs.join(", ")}` : null,
    ].filter(Boolean);
    const body = `${details.join("\n")}\n\n${form.message}`;

    trackEvent({ name: "project_form_submit", service: needs.join(", "), hasFiles: false });
    setStatus("sending");

    try {
      const payload: ContactInput = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        needs,
        message: form.message,
        lang,
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("done");
        return;
      }
    } catch {
      // fall through to mailto
    }

    // No mail service configured (or it failed): hand the message to the visitor's mail app.
    const subject = `${c.subject}: ${form.name}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("mailto");
  };

  return (
    <SiteLayout lang={lang}>
      <PageHeader title={c.title} lead={c.lead} />

      <section className="wrap grid gap-16 pb-20 md:pb-28 lg:grid-cols-12">
        <form onSubmit={onSubmit} noValidate className="lg:col-span-7">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />

          <label className="block font-semibold">
            {c.message}
            <textarea
              required
              rows={6}
              placeholder={c.messageHint}
              className={cn(field, "resize-y")}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </label>

          <fieldset className="mt-8">
            <legend className="font-semibold">{c.need}</legend>
            <div className="mt-3 flex flex-wrap gap-[3px]">
              {services.map((s) => {
                const on = selected.includes(s.slug);
                return (
                  <button
                    key={s.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(s.slug)}
                    className={cn(
                      "min-h-12 rounded-md px-4 transition-colors duration-200",
                      on ? "bg-foreground text-background" : "bg-card hover:bg-tile",
                    )}
                  >
                    {s.title[lang]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <label className="block font-semibold">
              {c.name}
              <input
                required
                autoComplete="name"
                className={field}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="block font-semibold">
              {c.email}
              <input
                required
                type="email"
                autoComplete="email"
                className={field}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label className="block font-semibold sm:col-span-2">
              {c.phone}
              <input
                type="tel"
                autoComplete="tel"
                className={field}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-6 text-lg font-semibold text-destructive">
              {error}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={status === "sending" || status === "done"}
              className={buttonClass()}
            >
              {status === "sending" ? c.sending : c.submit}
            </button>
            <span>{c.or}</span>
            <ButtonLink href={contact.whatsapp} variant="outline">
              {c.whatsapp}
            </ButtonLink>
          </div>

          <p className="mt-6 max-w-[34rem] text-muted-foreground" aria-live="polite">
            {status === "done" ? (
              <span className="text-lg font-semibold text-foreground">{c.done}</span>
            ) : status === "mailto" ? (
              <>
                {c.sent}{" "}
                <a className="link text-foreground" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </>
            ) : (
              c.note
            )}
          </p>
        </form>

        <aside className="lg:col-span-4 lg:col-start-9">
          <h2 className="title text-2xl">{c.nextTitle}</h2>
          <ol className="mt-5 grid gap-5">
            {c.next.map((step, i) => (
              <li key={step} className="flex gap-4 leading-snug">
                <span
                  aria-hidden
                  className="title flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-glaze text-lg text-white tabular-nums"
                >
                  {i + 1}
                </span>
                <span className="pt-1 text-lg leading-snug">{step}</span>
              </li>
            ))}
          </ol>
          <h2 className="title mt-12 text-2xl">{c.direct}</h2>
          <ul className="mt-4 grid justify-items-start gap-3 text-lg">
            <li>
              <a className="link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </li>
            <li>
              <a className="link" href={`tel:${contact.phone.replace(/\s/g, "")}`}>
                {contact.phone}
              </a>
            </li>
            <li>
              <a
                className="link"
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram: @100kraft
              </a>
            </li>
          </ul>
        </aside>
      </section>
    </SiteLayout>
  );
}
