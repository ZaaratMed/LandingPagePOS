"use client";

import Image from "next/image";
import type { ImageAsset } from "@/config/images";
import type { Pending } from "@/config/business";
import { packs, type PackId } from "@/config/offers";
import { formatPrice } from "@/lib/order";
import { useSite } from "./SiteProvider";

/** A photo from src/config/images.ts. Temporary photos always say so. */
export function Photo({ asset, sizes, priority = false, className = "", imageClassName = "", label = true }: {
  asset: ImageAsset; sizes: string; priority?: boolean; className?: string; imageClassName?: string; label?: boolean;
}) {
  const { lang, t } = useSite();
  return (
    <div className={`relative overflow-hidden bg-canvas ${className}`}>
      <Image src={asset.src} width={asset.width} height={asset.height} alt={asset.alt[lang]} sizes={sizes} preload={priority}
        fetchPriority={priority ? "high" : undefined}
        style={{ objectPosition: asset.focus, aspectRatio: `${asset.width} / ${asset.height}` }}
        className={`h-full w-full ${asset.onWhite ? "object-contain mix-blend-multiply" : "object-cover"} ${imageClassName}`} />
      {asset.placeholder && label && (
        <span className="absolute end-1.5 top-1.5 rounded-sm bg-ink/80 px-1.5 py-px text-[0.75rem] leading-normal text-white">{t.pending.photo}</span>
      )}
    </div>
  );
}

/** "[Label : à compléter]". French puts a space before the colon, Arabic does not. */
export function PendingNote({ label, value }: { label: string; value?: string }) {
  const { lang, t } = useSite();
  return <span className="pending">[{label}{lang === "fr" ? "\u00A0: " : ": "}{value ?? t.pending.suffix}]</span>;
}

/** A business detail: the real value, a visible [placeholder], or nothing. */
export function Detail({ value, label, className }: { value: Pending; label: string; className?: string }) {
  const { lang, showPlaceholders } = useSite();
  if (value) return <span className={className}>{value[lang]}</span>;
  if (!showPlaceholders) return null;
  return <span className={className}><PendingNote label={label} /></span>;
}

/** Price block. The "from" line is always there for the pack that has a starting price. */
export function Price({ pack, className = "", amountClassName = "" }: { pack: PackId; className?: string; amountClassName?: string }) {
  const { lang, t } = useSite();
  const { price, priceFrom } = packs[pack];
  return (
    <span className={`block ${className}`}>
      <span className="block text-[0.875rem] leading-snug">{priceFrom ? t.packs.fromLabel : t.packs.priceLabel}</span>
      <span className={`block font-semibold whitespace-nowrap ${amountClassName}`}>{formatPrice(price, lang)}</span>
    </span>
  );
}

export function SectionHead({ title, lead, className = "" }: { title: string; lead?: string; className?: string }) {
  return (
    <div className={`max-w-[44rem] ${className}`}>
      <h2 className="title">{title}</h2>
      {lead && <p className="lead mt-3">{lead}</p>}
    </div>
  );
}
