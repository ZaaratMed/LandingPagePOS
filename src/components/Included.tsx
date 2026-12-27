"use client";

import { business } from "@/config/business";
import { componentImages } from "@/config/images";
import { componentIds, type ComponentId } from "@/config/offers";
import { CheckIcon } from "./icons";
import { useSite } from "./SiteProvider";
import { Detail, Photo, SectionHead } from "./ui";

/** Screen and software carry the daily work, so they get the wide columns. */
const span: Record<ComponentId, string> = {
  screen: "md:col-span-7", printer: "md:col-span-5", drawer: "md:col-span-5", software: "md:col-span-7",
};

export function Included() {
  const { t } = useSite();
  return (
    <section id="contenu" className="section">
      <div className="shell">
        <SectionHead title={t.included.title} lead={t.included.lead} />
        <ul className="mt-9 grid gap-x-10 gap-y-7 md:mt-14 md:grid-cols-12 md:gap-y-14">
          {componentIds.map((id) => (
            <li key={id} className={`grid grid-cols-[7.5rem_minmax(0,1fr)] items-start gap-4 md:block ${span[id]}`}>
              <Photo asset={componentImages[id]} sizes="(min-width: 768px) 58vw, 160px" className="rounded-md md:h-[21rem]" />
              <div className="md:mt-5 md:max-w-[32rem]">
                <h3 className="text-[1.1875rem] leading-snug md:text-[1.375rem]">{t.components[id].name}</h3>
                <p className="mt-1 leading-relaxed md:mt-2">{t.components[id].text}</p>
                {(id === "printer" || id === "software") && (
                  <Detail value={business.specs[id]} label={t.included.pendingLabels[id]} className="mt-2 block text-[0.9375rem] font-semibold text-ink" />
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-9 flex items-start gap-3 border-t border-line pt-6 text-[1.0625rem] font-semibold text-ink md:mt-14">
          <CheckIcon className="mt-1 shrink-0 text-cobalt" />{t.included.setup}
        </p>
      </div>
    </section>
  );
}
