"use client";

import { componentIds, packs } from "@/config/offers";
import { formatMonths, formatPrice, type ServiceArea } from "@/lib/order";
import { useSite } from "./SiteProvider";

/** The order, printed like the ticket the customer's own till will print. */
export function Receipt({ service, compact = false, className = "" }: { service?: ServiceArea | null; compact?: boolean; className?: string }) {
  const { t, lang, pack } = useSite();
  const { price, priceFrom, warrantyMonths } = packs[pack];
  return (
    <div className={`receipt ${className}`}>
      {/* The key restarts the print animation when the pack changes. */}
      <div key={pack} className={`receipt-paper receipt-print text-[0.9375rem] leading-relaxed text-ink ${compact ? "text-[0.875rem]" : ""}`}>
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">{t.packs[pack].name}</span>
          {!compact && <span className="text-[0.8125rem] text-muted">{t.receipt.title}</span>}
        </p>
        <hr className="receipt-rule my-2.5" />
        <ul>
          {componentIds.map((id) => (
            <li key={id} className="flex justify-between gap-3"><span>{t.components[id].name}</span>{!compact && <span className="text-muted">1</span>}</li>
          ))}
          <li>{compact ? t.receipt.setupShort : t.receipt.setup}</li>
        </ul>
        {!compact && <hr className="receipt-rule my-2.5" />}
        {!compact && <dl>
          <div className="flex justify-between gap-3"><dt className="text-muted">{t.receipt.warranty}</dt><dd>{formatMonths(warrantyMonths, lang)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted">{t.receipt.condition}</dt><dd>{t.packs[pack].condition}</dd></div>
          {service && <div className="flex justify-between gap-3"><dt className="text-muted">{t.receipt.service}</dt><dd className="text-end">{t.receipt[service]}</dd></div>}
        </dl>}
        <hr className="receipt-rule my-2.5" />
        <dl>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[0.875rem]">{priceFrom ? t.receipt.from : t.receipt.total}</dt>
            <dd className={`font-semibold whitespace-nowrap ${compact ? "text-[1.25rem]" : "text-[1.5rem]"}`}>{formatPrice(price, lang)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
