"use client";

import { business } from "@/config/business";
import type { Lang } from "@/lib/order";
import { useSite } from "./SiteProvider";

export function BrandName() {
  const { lang, t, showPlaceholders } = useSite();
  const name = business.name?.[lang];
  if (name) return <span className="text-[1.125rem] font-semibold text-ink">{name}</span>;
  return showPlaceholders ? <span className="pending">[{t.pending.name}]</span> : <span />;
}

function LanguageSwitch() {
  const { lang, setLang, t } = useSite();
  const option = (value: Lang, label: string) => (
    <button type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)}
      className={`min-h-11 px-2.5 text-[0.9375rem] underline-offset-[6px] ${lang === value ? "font-semibold text-ink underline decoration-cobalt decoration-2" : "text-muted hover:text-ink"}`}>
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={t.nav.language} className="-me-2.5 flex items-center md:me-0">
      {option("ar", "العربية")}
      <span aria-hidden="true" className="h-4 w-px bg-line-strong" />
      {option("fr", "FR")}
    </div>
  );
}

export function Header() {
  const { t, openForm } = useSite();
  const links = [["#contenu", t.nav.included], ["#packs", t.nav.offers], ["#etapes", t.nav.process], ["#questions", t.nav.faq]];
  return (
    <header className="z-30 border-b border-line bg-white md:sticky md:top-0">
      <div className="shell flex min-h-14 items-center justify-between gap-6 md:min-h-[4.5rem]">
        <BrandName />
        <nav aria-label={t.nav.label} className="hidden lg:block">
          <ul className="flex gap-7 text-[0.9375rem]">
            {links.map(([href, label]) => <li key={href}><a href={href} className="text-text underline-offset-[6px] hover:text-ink hover:underline">{label}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-5">
          <LanguageSwitch />
          <button type="button" onClick={() => openForm({ source: "header" })} className="btn btn-primary hidden min-h-11 px-5 text-[0.9375rem] md:inline-flex">{t.nav.order}</button>
        </div>
      </div>
    </header>
  );
}
