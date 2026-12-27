"use client";

import { business } from "@/config/business";
import { ChevronIcon } from "./icons";
import { useSite } from "./SiteProvider";
import { Detail } from "./ui";

type PendingKey = "warrantyTerms" | "deliveryTerms" | "softwareLicence";

export function Faq() {
  const { t } = useSite();
  return (
    <section id="questions" className="section bg-canvas">
      <div className="shell grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <h2 className="title">{t.faq.title}</h2>
        <div className="border-t border-line-strong">
          {t.faq.items.map((item, index) => (
            <details key={index} className="group border-b border-line-strong" open={index === 0}>
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 text-[1.0625rem] leading-snug font-semibold text-ink md:text-[1.125rem] [&::-webkit-details-marker]:hidden">
                <h3 className="font-semibold">{item.q}</h3>
                <ChevronIcon className="shrink-0 transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="max-w-[42rem] pb-5">
                <p>{item.a}</p>
                {"pending" in item && item.pending && (
                  <Detail value={business[item.pending as PendingKey]} label={t.faq.pendingLabels[item.pending as PendingKey]} className="mt-2 block" />
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
