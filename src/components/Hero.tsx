"use client";

import { useEffect } from "react";
import { heroImage } from "@/config/images";
import { packOrder } from "@/config/offers";
import { trackViewContent } from "@/lib/tracking";
import { PackSelector } from "./PackSelector";
import { Receipt } from "./Receipt";
import { useSite } from "./SiteProvider";
import { Photo } from "./ui";

/** On a computer, the equipment stays above the ticket, so the ticket never hides it. */
const photo = heroImage.onWhite
  ? {
      sizes: "(min-width: 1536px) 36rem, (min-width: 1024px) 30rem, (min-width: 640px) 29rem, 14rem",
      image: "lg:object-[78%_50%] lg:px-8 lg:pt-10 lg:pb-[15.5rem] 2xl:pt-14 2xl:pb-24",
    }
  : { sizes: "(min-width: 1024px) 52vw, 100vw", image: "" };

export function Hero() {
  const { t, pack, openForm } = useSite();
  // Both packs and their prices are in this first section, so opening the page is seeing them.
  useEffect(() => trackViewContent(packOrder), []);
  const side = heroImage.receiptSide;

  const column = "px-5 md:px-8 lg:col-start-1 lg:ps-[max(2rem,calc((100cqw-77.5rem)/2+2rem))] lg:pe-14";
  return (
    <section id="accueil" className="@container">
      {/* One photo for every layout, so phones never download the desktop version as well. */}
      <div className="lg:grid lg:min-h-[41rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:grid-rows-[1fr_auto_auto_1fr]">
        <div className={`${column} pt-6 lg:row-start-2 lg:pt-12`}>
          <h1 className="display">{t.hero.title}</h1>
          <p className="lead mt-3 max-w-[36rem] md:mt-5">{t.hero.lead}</p>
        </div>
        <div className="relative mt-5 px-5 md:px-8 lg:col-start-2 lg:row-span-full lg:mt-0 lg:px-0">
          <div className="lg:absolute lg:inset-0">
            <Photo asset={heroImage} priority sizes={photo.sizes} className="rounded-md lg:h-full lg:rounded-none" imageClassName={`max-h-[min(13.5rem,29svh)] sm:max-h-[28rem] lg:max-h-none ${photo.image}`} />
            {heroImage.pack && <p className="absolute left-8 top-3 text-[0.875rem] font-semibold text-ink md:left-12 md:top-5 md:text-[1rem] lg:left-6 lg:top-6">{t.packs[heroImage.pack].name}</p>}
          </div>
          {/* Placed by photo side, not by language: it must stay on the empty part of the picture. */}
          {side !== "none" && <Receipt compact className={`absolute -bottom-10 z-10 hidden w-[13.5rem] lg:block ${side === "left" ? "left-6" : "right-6"}`} />}
        </div>
        <div className={`${column} mt-5 md:mt-7 lg:row-start-3 lg:pb-12`}>
          <div className="max-w-[34rem]">
            <PackSelector name="hero-pack" source="hero" />
            <button type="button" data-cta-zone onClick={() => openForm({ source: "hero" })} className="btn btn-primary mt-4 w-full text-[1.125rem]">{t.packs[pack].cta}</button>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{t.hero.reassurance}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
