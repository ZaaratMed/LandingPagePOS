"use client";

import { packImages } from "@/config/images";
import { componentIds, packOrder, packs, type PackId } from "@/config/offers";
import { formatMonths } from "@/lib/order";
import { CheckIcon } from "./icons";
import { useSite } from "./SiteProvider";
import { PendingNote, Photo, Price, SectionHead } from "./ui";

const longest = Math.max(...packOrder.map((id) => packs[id].warrantyMonths));

/** Two columns sharing the same rows (subgrid), so each line compares like with like. */
export function Offers() {
  const { t } = useSite();
  return (
    <section id="packs" className="section bg-canvas">
      <div className="shell">
        <SectionHead title={t.offers.title} />
        <div className="mt-8 grid grid-cols-2 grid-rows-[repeat(7,auto)] overflow-hidden rounded-md border border-line bg-white shadow-frame md:mt-12">
          {packOrder.map((id, index) => <Column key={id} id={id} divided={index > 0} />)}
        </div>
        <p className="mt-5 max-w-[44rem] text-[0.9375rem] text-muted">{t.offers.note}</p>
      </div>
    </section>
  );
}

function Column({ id, divided }: { id: PackId; divided: boolean }) {
  const { t, lang, openForm, showPlaceholders } = useSite();
  const pack = packs[id];
  const photo = packImages[id];
  const isNew = id === "neuf";
  const row = "px-3.5 sm:px-6 md:px-10";
  return (
    <article aria-labelledby={`pack-${id}`} className={`row-span-7 grid grid-rows-subgrid gap-y-0 border-t-4 ${isNew ? "border-t-cobalt" : "border-t-line-strong"} ${divided ? "border-s border-s-line" : ""}`}>
      <div className="grid place-items-center px-1.5 pt-3 sm:px-6 md:pt-8">
        {photo && <Photo asset={photo} sizes="(min-width: 640px) 272px, 45vw" className="w-full max-w-[17rem]" />}
        {!photo && showPlaceholders && <p className="text-center"><PendingNote label={t.pending.packPhoto} /></p>}
      </div>
      <header className={`${row} pt-4 pb-5`}>
        <h3 id={`pack-${id}`} className={`text-[1.1875rem] leading-snug md:text-[1.5rem] ${isNew ? "text-cobalt" : ""}`}>{t.packs[id].name}</h3>
        <Price pack={id} className="mt-3" amountClassName="text-[1.625rem] leading-tight text-ink sm:text-[2.25rem] md:text-[2.75rem]" />
      </header>
      <Row className={row} label={t.offers.condition}><span className="font-semibold text-ink">{t.packs[id].condition}</span></Row>
      <Row className={row} label={t.offers.warranty}>
        <span className="font-semibold text-ink">{formatMonths(pack.warrantyMonths, lang)}</span>
        {/* One mark per month: the difference is visible before it is read. */}
        <span aria-hidden="true" className="mt-2 flex max-w-[15rem] gap-[3px]">
          {Array.from({ length: longest }, (_, month) => <span key={month} className={`h-2 flex-1 rounded-[1px] ${month < pack.warrantyMonths ? (isNew ? "bg-cobalt" : "bg-ink") : "bg-line"}`} />)}
        </span>
      </Row>
      <Row className={row} label={t.offers.contents}>
        <ul className="space-y-1.5 text-[0.9375rem] leading-snug md:text-[1.0625rem]">
          {[...componentIds.map((component) => t.components[component].name), t.receipt.setup].map((name) => (
            <li key={name} className="flex items-start gap-1.5 sm:gap-2.5"><CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-cobalt" />{name}</li>
          ))}
        </ul>
      </Row>
      <Row className={row} label={t.offers.suits}><span className="block text-[0.9375rem] leading-relaxed md:text-[1.0625rem]">{t.packs[id].suits}</span></Row>
      <div className={`${row} pt-2 pb-5 md:pb-9`} data-cta-zone>
        <button type="button" onClick={() => openForm({ source: "offers", pack: id })} aria-label={t.packs[id].cta} className={`btn w-full px-2 ${isNew ? "btn-primary" : "btn-outline"}`}>
          <span className="sm:hidden">{t.offers.cta}</span><span className="hidden sm:inline">{t.packs[id].cta}</span>
        </button>
      </div>
    </article>
  );
}

function Row({ label, children, className }: { label: string; children: React.ReactNode; className: string }) {
  return (
    <div className={className}>
      <div className="h-full border-t border-line py-4">
        <p className="mb-1 text-[0.875rem] leading-snug text-muted">{label}</p>
        {children}
      </div>
    </div>
  );
}
