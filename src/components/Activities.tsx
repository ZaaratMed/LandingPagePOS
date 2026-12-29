"use client";

import { activityImages } from "@/config/images";
import { activityIds } from "@/config/offers";
import { useSite } from "./SiteProvider";
import { Photo, SectionHead } from "./ui";

/** Each photo starts an order; the activity is saved with the order without being asked again. */
export function Activities() {
  const { t, openForm } = useSite();
  return (
    <section id="activites" className="section border-t border-line">
      <div className="shell">
        <SectionHead title={t.activities.title} lead={t.activities.lead} />
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 md:mt-12 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
          {activityIds.map((id, index) => {
            // Two cards per row on phones: a card left alone on the last row puts its text beside its photo.
            const alone = index === activityIds.length - 1 && index % 2 === 0;
            return (
              <li key={id} className={alone ? "col-span-2 md:col-span-1" : ""}>
                <button type="button" onClick={() => openForm({ source: "activities", activity: id })}
                  className={`group w-full rounded-md text-start ${alone ? "grid grid-cols-2 items-center gap-x-4 md:block" : "block"}`}>
                  <Photo asset={activityImages[id]} label={false} sizes="(min-width: 768px) 32vw, 48vw" className="rounded-md" imageClassName="transition-transform duration-300 group-hover:scale-[1.025]" />
                  <span className={`block ${alone ? "md:mt-3" : "mt-3"}`}>
                    <span className="block text-[1.0625rem] leading-snug font-semibold text-ink underline-offset-4 group-hover:underline md:text-[1.1875rem]">{t.activities.items[id].name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-relaxed">{t.activities.items[id].text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
