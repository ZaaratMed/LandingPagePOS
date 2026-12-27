"use client";

import { packOrder } from "@/config/offers";
import { useSite } from "./SiteProvider";
import { Price } from "./ui";

/** Two radio buttons sharing one frame. Used in the hero and in the order form. */
export function PackSelector({ name, source }: { name: string; source: string }) {
  const { t, pack, selectPack } = useSite();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-ink">{t.packs.choose}</legend>
      <div className="grid grid-cols-2 gap-2.5">
        {packOrder.map((id) => {
          const checked = pack === id;
          return (
            <label key={id} className={`relative block rounded-md border p-3 transition-colors sm:p-4 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-cobalt ${checked ? "border-cobalt bg-cobalt-tint shadow-[inset_0_0_0_1px_var(--color-cobalt)]" : "border-line-strong bg-white hover:border-ink"}`}>
              <input type="radio" name={name} value={id} checked={checked} onChange={() => selectPack(id, source)} className="peer sr-only" />
              <span className="flex items-center justify-between gap-1.5 text-[0.9375rem] font-semibold text-ink sm:text-[1.0625rem]">
                {t.packs[id].name}
                <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] ${checked ? "border-cobalt" : "border-line-strong"}`}>
                  {checked && <span className="size-2.5 rounded-full bg-cobalt" />}
                </span>
              </span>
              <Price pack={id} className="mt-1.5" amountClassName="text-[1.375rem] leading-snug text-ink sm:text-[1.625rem]" />
              <span className="mt-1 block text-[0.875rem] leading-snug">{t.packs[id].warranty}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
