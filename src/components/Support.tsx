"use client";

import { business } from "@/config/business";
import { packOrder, packs } from "@/config/offers";
import { formatMonths } from "@/lib/order";
import { useSite } from "./SiteProvider";
import { Detail, SectionHead } from "./ui";

export function Support() {
  const { t, lang } = useSite();
  return (
    <section id="garantie" className="section">
      <div className="shell">
        <SectionHead title={t.support.title} lead={t.support.lead} />
        <div className="mt-9 grid gap-12 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <dl className="divide-y divide-line border-y border-line">
              {packOrder.map((id) => (
                <div key={id} className="flex items-baseline justify-between gap-4 py-5">
                  <dt className="text-[1.0625rem]">{t.packs[id].name}</dt>
                  <dd className="text-[2rem] leading-tight font-semibold whitespace-nowrap text-ink md:text-[2.5rem]">{formatMonths(packs[id].warrantyMonths, lang)}</dd>
                </div>
              ))}
            </dl>
            {!business.warrantyTerms && <p className="mt-5">{t.support.termsNote}</p>}
            <Detail value={business.warrantyTerms} label={t.support.terms} className="mt-3 block" />
          </div>
          <table className="w-full border-collapse self-start text-start text-[0.9375rem] leading-relaxed md:text-[1.0625rem]">
            <caption className="mb-3 text-start font-semibold text-ink">{t.support.tableTitle}</caption>
            <thead>
              <tr className="border-b-2 border-ink text-ink">
                <th scope="col" className="w-[28%] py-3 pe-2 text-start font-semibold"><span className="sr-only">{t.support.serviceHead}</span></th>
                <th scope="col" className="w-[36%] py-3 pe-3 text-start font-semibold">{t.support.fesHead}</th>
                <th scope="col" className="w-[36%] py-3 text-start font-semibold">{t.support.remoteHead}</th>
              </tr>
            </thead>
            <tbody>
              {t.support.rows.map((row) => (
                <tr key={row.name} className="border-b border-line align-top">
                  <th scope="row" className="py-3.5 pe-2 text-start font-semibold text-ink">{row.name}</th>
                  <td className="py-3.5 pe-3">{row.fes}</td>
                  <td className="py-3.5">{row.remote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
