"use client";

import { useEffect, useState } from "react";
import { formatPackPrice } from "@/lib/order";
import { useSite } from "./SiteProvider";

/**
 * Phone only. Appears once the hero button has scrolled past the top, never before (it would hide
 * the prices on short screens), and steps aside whenever another order button is on screen. A spacer at the end of the page keeps the footer readable.
 */
export function StickyOrderBar() {
  const { t, lang, pack, openForm } = useSite();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const zones = document.querySelectorAll("[data-cta-zone]");
    const onScreen = new Set<Element>();
    let pastHero = false;
    const update = () => setVisible(pastHero && onScreen.size === 0);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      update();
    });
    zones.forEach((element) => observer.observe(element));
    // Watches the area above the screen. A fast flick can carry the hero button from below the
    // screen to above it without ever being seen, and only this kind of area notices.
    const above = new IntersectionObserver(
      ([entry]) => {
        pastHero = entry.isIntersecting;
        update();
      },
      { rootMargin: "100000px 0px -100% 0px" },
    );
    above.observe(zones[0]);
    return () => {
      observer.disconnect();
      above.disconnect();
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="h-20 md:hidden" />
      <div inert={!visible} className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] transition-transform duration-200 md:hidden ${visible ? "" : "translate-y-full"}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[0.875rem] leading-snug">
            <span className="block font-semibold text-ink">{t.packs[pack].name}</span>
            <span className="block whitespace-nowrap">{formatPackPrice(pack, lang)}</span>
          </p>
          <button type="button" onClick={() => openForm({ source: "sticky" })} className="btn btn-primary min-h-12 shrink-0 px-6">{t.nav.order}</button>
        </div>
      </div>
    </>
  );
}
