"use client";

import { useEffect } from "react";
import { packOrder } from "@/config/offers";
import { trackViewContent } from "@/lib/tracking";
import { HeroFacts, HeroScene } from "./HeroScene";
import { PackSelector } from "./PackSelector";
import { useSite } from "./SiteProvider";

export function Hero() {
  const { t, pack, openForm } = useSite();
  // Both packs and their prices are in this first section, so opening the page is seeing them.
  useEffect(() => trackViewContent(packOrder), []);

  const column = "px-5 md:px-8 lg:col-start-1 lg:ps-[max(2rem,calc((100cqw-77.5rem)/2+2rem))] lg:pe-14";
  return (
    <section id="accueil" className="@container">
      {/* One photo for every layout, so phones never download the desktop version as well. */}
      <div className="lg:grid lg:min-h-[41rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:grid-rows-[1fr_auto_auto_auto_1fr]">
        <div className={`${column} pt-5 md:pt-6 lg:row-start-2 lg:pt-12`}>
          <h1 className="display">{t.hero.title}</h1>
        </div>
        <div className="relative mt-4 md:mt-6 lg:col-start-2 lg:row-span-full lg:mt-0">
          <div className="lg:absolute lg:inset-0"><HeroScene /></div>
          <HeroFacts className="absolute inset-x-5 bottom-5 hidden lg:grid" />
        </div>
        <div className={`${column} mt-4 md:mt-7 lg:row-start-4 lg:pb-12`}>
          <div className="max-w-[34rem]">
            <PackSelector name="hero-pack" source="hero" />
            <button type="button" data-cta-zone onClick={() => openForm({ source: "hero" })} className="btn btn-primary mt-4 w-full text-[1.125rem]">{t.packs[pack].cta}</button>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{t.hero.reassurance}</p>
          </div>
        </div>
        {/* On phones it comes after the order button, so the photo, the prices and the button share the first screen. */}
        <div className={`${column} mt-5 lg:row-start-3`}>
          <p className="lead max-w-[36rem]">{t.hero.lead}</p>
          <HeroFacts className="mt-5 grid lg:hidden" />
        </div>
      </div>
    </section>
  );
}
