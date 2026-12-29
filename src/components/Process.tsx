"use client";

import { useSite } from "./SiteProvider";
import { SectionHead } from "./ui";

export function Process() {
  const { t } = useSite();
  return (
    <section id="etapes" className="section border-t border-line">
      <div className="shell">
        <SectionHead title={t.process.title} lead={t.process.lead} />
        <div className="mt-9 grid gap-12 md:mt-14 md:grid-cols-2 md:gap-16 lg:gap-24">
          {(["fes", "remote"] as const).map((area) => (
            <div key={area}>
              <div className="border-b-2 border-ink pb-4">
                <h3 className="text-[1.375rem] leading-snug">{t.process[area].title}</h3>
                <p className="mt-0.5 font-semibold text-cobalt">{t.process[area].tag}</p>
              </div>
              <ol className="mt-6">
                {t.process[area].steps.map((step, index, all) => (
                  <li key={step.title} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-4 pb-6 last:pb-0">
                    {index < all.length - 1 && <span aria-hidden="true" className="absolute start-4 top-9 bottom-1 w-px bg-line-strong" />}
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border-[1.5px] border-cobalt text-[0.9375rem] leading-none font-semibold text-cobalt">{index + 1}</span>
                    <div>
                      <h4 className="font-semibold text-ink">{step.title}</h4>
                      <p className="leading-relaxed">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
