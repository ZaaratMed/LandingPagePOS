"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { heroCallouts, heroImage, heroStage, showCallouts } from "@/config/images";
import { componentIds, type ComponentId } from "@/config/offers";
import { dictionaries } from "@/content";
import type { Lang } from "@/lib/order";
import { DrawerIcon, HeadsetIcon, PrinterIcon, SettingsIcon, ShieldIcon, SoftwareIcon, TouchIcon, TruckIcon } from "./icons";
import { useSite } from "./SiteProvider";

const { x: X, y: Y, width: W, height: H } = heroStage;
const percent = (value: number, total: number) => `${(value / total) * 100}%`;
const icons: Record<ComponentId, typeof TouchIcon> = { screen: TouchIcon, printer: PrinterIcon, drawer: DrawerIcon, software: SoftwareIcon };

/** Two short strokes at the end of the curve, turned the way the curve arrives. */
function arrowHead([cx, cy]: readonly number[], [x, y]: readonly number[]) {
  const angle = Math.atan2(y - cy, x - cx);
  const point = (turn: number) => `${(x - 30 * Math.cos(angle + turn)).toFixed(1)} ${(y - 30 * Math.sin(angle + turn)).toFixed(1)}`;
  return `M${point(0.55)}L${x} ${y}L${point(-0.55)}`;
}

/**
 * The pack in a shop, with an arrow from the name of each item to the item itself.
 * The names are real text over the photo: sharp on every screen, and always in both languages.
 */
export function HeroScene() {
  const { lang, t } = useSite();
  const languages: Lang[] = lang === "ar" ? ["ar", "fr"] : ["fr", "ar"];
  return (
    <div className="scene">
      <div className="scene-stage">
        <Image src={heroImage.src} width={heroImage.width} height={heroImage.height} alt={heroImage.alt[lang]} preload fetchPriority="high"
          sizes="(min-width: 1024px) 64rem, (min-width: 640px) 60rem, 100vw"
          style={{ left: percent(-X, W), top: percent(-Y, H), width: percent(heroImage.width, W) }}
          className="absolute h-auto max-w-none" />
        {showCallouts && (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {componentIds.map((id, index) => {
                const { from, bend, to } = heroCallouts[id];
                const line = `M${from.join(" ")}Q${bend.join(" ")} ${to.join(" ")}`;
                const head = arrowHead(bend, to);
                return (
                  <g key={id} style={{ "--step": index } as CSSProperties}>
                    {/* Blue underneath, so the white arrow stays visible on the pale shelves and on the lit screen. */}
                    <path d={line} pathLength={1} className="scene-line stroke-cobalt" strokeWidth={19} />
                    <path d={head} className="scene-head stroke-cobalt" strokeWidth={19} />
                    <path d={line} pathLength={1} className="scene-line stroke-white" strokeWidth={8} />
                    <path d={head} className="scene-head stroke-white" strokeWidth={8} />
                  </g>
                );
              })}
            </svg>
            {/* The photo's description already names the items, so screen readers skip these. */}
            <div aria-hidden="true">
              {componentIds.map((id) => {
                const { side, y } = heroCallouts[id];
                const Icon = icons[id];
                return (
                  <p key={id} className="scene-label" style={{ top: percent(y, H), [side]: "clamp(4px, 2.9cqw - 6px, 16px)" }}>
                    <Icon className="scene-icon" />
                    <span className="grid justify-items-start">
                      {languages.map((language, index) => (
                        <span key={language} lang={language} dir={language === "ar" ? "rtl" : "ltr"} className={index === 0 ? "scene-name" : "scene-second"}>
                          {dictionaries[language].components[id].short}
                        </span>
                      ))}
                    </span>
                  </p>
                );
              })}
            </div>
          </>
        )}
      </div>
      {heroImage.pack && <p className="absolute left-2 top-2 rounded-sm bg-cobalt px-2 py-0.5 text-[0.8125rem] font-semibold leading-relaxed text-white md:left-5 md:top-5 md:px-3 md:text-[0.9375rem]">{t.packs[heroImage.pack].name}</p>}
    </div>
  );
}

const factIcons = { delivery: TruckIcon, setup: SettingsIcon, help: HeadsetIcon, warranty: ShieldIcon };

/** What comes with either pack. Only services the owner has confirmed. */
export function HeroFacts({ className = "" }: { className?: string }) {
  const { t } = useSite();
  return (
    <ul className={`hero-facts ${className}`}>
      {(Object.keys(factIcons) as (keyof typeof factIcons)[]).map((id) => {
        const Icon = factIcons[id];
        return <li key={id}><Icon width={28} height={28} strokeWidth={1.75} className="shrink-0" /><span>{t.hero.facts[id]}</span></li>;
      })}
    </ul>
  );
}
