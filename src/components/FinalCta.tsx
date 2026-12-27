"use client";

import { packOrder } from "@/config/offers";
import { BrandName } from "./Header";
import { useSite } from "./SiteProvider";
import { Price } from "./ui";

export function FinalCta() {
  const { t, openForm } = useSite();
  return (
    <section id="commander" data-cta-zone className="on-cobalt section bg-cobalt text-cobalt-soft">
      <div className="shell grid gap-9 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div>
          <h2 className="title text-white">{t.final.title}</h2>
          <p className="lead mt-3 max-w-[32rem]">{t.final.lead}</p>
        </div>
        <ul className="border-t border-white/30">
          {packOrder.map((id) => (
            <li key={id} className="grid gap-4 border-b border-white/30 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="flex items-end justify-between gap-4 sm:block">
                <div>
                  <h3 className="text-[1.1875rem] text-white">{t.packs[id].name}</h3>
                  <p className="text-[0.9375rem]">{t.packs[id].warranty}</p>
                </div>
                <Price pack={id} className="text-end sm:mt-1 sm:text-start" amountClassName="text-[1.75rem] leading-tight text-white" />
              </div>
              <button type="button" onClick={() => openForm({ source: "final", pack: id })} className="btn btn-invert w-full sm:w-auto">{t.packs[id].cta}</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useSite();
  return (
    <footer className="py-9 text-[0.9375rem]">
      <div className="shell flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><BrandName /><span>{t.footer.place}</span></p>
        <p className="text-muted">{t.footer.summary}</p>
      </div>
    </footer>
  );
}
