import type { ActivityId, ComponentId, PackId } from "./offers.ts";

/**
 * Every picture used on the site.
 *
 * To replace one: put your photo in /public/images under the SAME file name and
 * proportions, then set `placeholder: false`. The "temporary photo" label disappears
 * and the photo becomes available to search engines. See docs/IMAGES.md.
 */
export interface ImageAsset {
  src: string;
  width: number;
  height: number;
  alt: { ar: string; fr: string };
  /** true = temporary stock photo, not the real product. Shows a label on the page. */
  placeholder: boolean;
  /** CSS object-position, if the subject must stay in frame. */
  focus?: string;
  /** true = product alone on a white background: shown whole on a light panel, never cropped. */
  onWhite?: boolean;
}

/** The large photo at the top of the page. */
export const heroImage: ImageAsset & { pack: PackId | null; receiptSide: "left" | "right" | "none" } = {
  src: "/images/hero-pack-neuf.jpg",
  width: 1188,
  height: 1132,
  alt: {
    ar: "الباك الجديد: شاشة لمس وطابعة تذاكر ودرج نقود",
    fr: "Pack Neuf : écran tactile, imprimante de tickets et tiroir-caisse",
  },
  placeholder: false,
  /** The pack in the photo. Its name is written on the photo, so nobody takes it for the other one. */
  pack: "neuf",
  /** Set it to false for a full scene (6:5), which then fills the frame. */
  onWhite: true,
  /** Side of the photo where the summary ticket sits. Keep it on the empty side. */
  receiptSide: "left",
};

/**
 * One real photo per pack, on a white background, shown above its price in the comparison.
 * `null` = not supplied yet. Never show one pack's photo for the other: the equipment differs.
 */
export const packImages: Record<PackId, ImageAsset | null> = {
  occasion: {
    src: "/images/pack-occasion.jpg",
    width: 936,
    height: 702, // 4:3
    alt: { ar: "الباك المستعمل: شاشة لمس وطابعة تذاكر ودرج نقود", fr: "Pack Occasion : écran tactile, imprimante de tickets et tiroir-caisse" },
    placeholder: false,
  },
  neuf: {
    src: "/images/pack-neuf.jpg",
    width: 544,
    height: 408, // 4:3
    alt: { ar: "الباك الجديد: شاشة لمس وطابعة تذاكر ودرج نقود", fr: "Pack Neuf : écran tactile, imprimante de tickets et tiroir-caisse" },
    placeholder: false,
  },
};

export const componentImages: Record<ComponentId, ImageAsset> = {
  screen: {
    src: "/images/component-ecran.jpg",
    width: 1104,
    height: 828, // 4:3
    alt: { ar: "شاشة لمس سوداء فوق قاعدتها", fr: "Écran tactile noir sur son pied" },
    placeholder: false,
    onWhite: true,
  },
  printer: {
    src: "/images/component-imprimante-printly.jpg",
    width: 1112,
    height: 834, // 4:3
    alt: { ar: "طابعة التذاكر الحرارية PRINTLY", fr: "Imprimante de tickets thermique PRINTLY" },
    placeholder: false,
    onWhite: true,
  },
  drawer: {
    src: "/images/component-tiroir-caisse.jpg",
    width: 976,
    height: 732, // 4:3
    alt: { ar: "درج نقود أسود مفتوح قليلاً، مع قفل ومفاتيح", fr: "Tiroir-caisse noir entrouvert, avec serrure et clés" },
    placeholder: false,
    onWhite: true,
  },
  software: {
    src: "/images/component-logiciel-posmarko.jpg",
    width: 1012,
    height: 759, // 4:3
    alt: { ar: "علبة برنامج الكاشير POSMARKO، وعليها صورة شاشة البيع", fr: "Boîte du logiciel de caisse POSMARKO, avec l'écran de vente" },
    placeholder: false,
    onWhite: true,
  },
};

const activity = (file: string, ar: string, fr: string): ImageAsset => ({
  src: `/images/${file}.jpg`,
  width: 1000,
  height: 750, // 4:3
  alt: { ar, fr },
  placeholder: true,
});

export const activityImages: Record<ActivityId, ImageAsset> = {
  cafe: activity("business-cafe", "داخل مقهى", "Comptoir d'un café"),
  restaurant: activity("business-restaurant", "قاعة مطعم مغربي", "Salle d'un restaurant marocain"),
  snack: activity("business-snack", "داخل سناك يبيع الشوارما", "Comptoir d'un snack avec broche de chawarma"),
  minimarket: activity("business-minimarket", "ممر داخل ميني ماركت", "Allée d'un minimarket"),
  grocery: activity("business-grocery", "محل مواد غذائية في المغرب", "Alimentation générale au Maroc"),
  clothing: activity("business-clothing", "داخل محل ملابس", "Intérieur d'une boutique de vêtements"),
  cosmetics: activity("business-cosmetics", "رفوف محل مواد التجميل", "Rayonnages d'une boutique de cosmétiques"),
  electronics: activity("business-electronics", "عرض إكسسوارات الهواتف", "Mur d'accessoires de téléphone"),
  other: activity("business-other-retail", "رفوف طواجين من الفخار", "Étagères de tajines en céramique"),
};

/**
 * Demonstration video. `source: null` = placeholder.
 *   { type: "file", src: "/video/demo.mp4" }     a file placed in /public/video
 *   { type: "youtube", id: "XXXXXXXXXXX" }       a YouTube video (loaded only on click)
 */
export const demoVideo: {
  source: null | { type: "file"; src: string } | { type: "youtube"; id: string };
  poster: ImageAsset;
} = {
  source: null,
  poster: {
    src: "/images/demo-video-poster.jpg",
    width: 1800,
    height: 1013, // 16:9
    alt: { ar: "شاشة كاشير فوق طاولة محل", fr: "Écran de caisse sur un comptoir" },
    placeholder: true,
  },
};

export const allImages: ImageAsset[] = [
  heroImage,
  ...Object.values(packImages).filter((image) => image !== null),
  ...Object.values(componentImages),
  ...Object.values(activityImages),
  demoVideo.poster,
];
