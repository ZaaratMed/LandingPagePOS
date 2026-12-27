import type { Metadata, Viewport } from "next";
import { business } from "@/config/business";
import { readEnv } from "@/config/env";
import { packImages } from "@/config/images";
import { packOrder, packs } from "@/config/offers";
import { dictionaries } from "@/content";
import type { Lang } from "./order";

const pathFor: Record<Lang, string> = { ar: "/", fr: "/fr" };

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export function buildMetadata(lang: Lang): Metadata {
  const { SITE_URL } = readEnv();
  const { title, description } = dictionaries[lang].meta;
  const name = business.name?.[lang];
  const fullTitle = name ? `${title} | ${name}` : title;
  const image = { url: `/og/og-${lang}.png`, width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description,
    alternates: { canonical: pathFor[lang], languages: { ar: pathFor.ar, fr: pathFor.fr, "x-default": pathFor.ar } },
    openGraph: {
      type: "website",
      url: pathFor[lang],
      title: fullTitle,
      description,
      locale: lang === "ar" ? "ar_MA" : "fr_MA",
      alternateLocale: lang === "ar" ? "fr_MA" : "ar_MA",
      images: [image],
      ...(name ? { siteName: name } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
    formatDetection: { telephone: false },
  };
}

/** Facts for search engines. Each pack gets its own photo, and a stock photo is never declared as the product's picture. */
export function structuredData(lang: Lang) {
  const { SITE_URL } = readEnv();
  const t = dictionaries[lang];
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...packOrder.map((id) => {
        const { price, priceFrom, condition } = packs[id];
        const photo = packImages[id];
        const itemCondition = condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition";
        return {
          "@type": "Product",
          name: t.packs[id].name,
          description: t.faq.items[0].a,
          ...(photo && !photo.placeholder ? { image: `${SITE_URL}${photo.src}` } : {}),
          offers: priceFrom
            ? { "@type": "AggregateOffer", lowPrice: price, priceCurrency: "MAD", itemCondition }
            : { "@type": "Offer", price, priceCurrency: "MAD", itemCondition, url: `${SITE_URL}${pathFor[lang]}` },
        };
      }),
      {
        "@type": "FAQPage",
        inLanguage: lang,
        mainEntity: t.faq.items.map((item) => {
          const detail = "pending" in item ? business[item.pending as "warrantyTerms" | "deliveryTerms" | "softwareLicence"]?.[lang] : null;
          return { "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: detail ? `${item.a} ${detail}` : item.a } };
        }),
      },
    ],
  };
}
