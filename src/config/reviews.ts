import type { Lang } from "../lib/order.ts";

/**
 * Real reviews from the POSMARKO page on Google, as shown on posmarko.ma (French) and posmarko.ma/ar (Arabic).
 * Copied word for word, never translated or reworded; "[…]" marks a passage left out to keep the card short.
 * To add one: copy its text, the name shown on Google and the link to the author's profile.
 */
export interface Review {
  author: string;
  text: string;
  /** Proof of origin: the author's profile on Google. Not shown on the page. */
  profile: string;
}

/** Update both when the number of reviews changes on Google. Last checked: 30 December 2026. */
export const reviewSummary = { rating: "5,0", count: 19, url: "https://www.google.com/maps?cid=6187632066306514008" };

const profile = (id: string) => `https://www.google.com/maps/contrib/${id}/reviews`;

/** Every one of them gave 5 stars. */
export const reviews: Record<Lang, Review[]> = {
  ar: [
    { author: "محمد الطنجي", text: "قمة الجودة و قمة في التعامل\nانصح جميع التجار بالتعامل مع posmarko", profile: profile("112078641758068117038") },
    { author: "AHMED BOUFOUSS", text: "معاملة جد ممتازة\nاحترافية عالية\nتوصيل رائع\nخدمة ما بعد البيع راقية", profile: profile("115162824924043848480") },
    { author: "HTONE", text: "تعامل رائع و كاليتي زوينة بزاف و احسن تمن صراحة", profile: profile("111877620969629681020") },
    { author: "Info Wahid", text: "المعاملة حاضرة قبل أي بيع وشراء ماشاء الله ونعم الناس", profile: profile("103589140504964647945") },
    { author: "Promo Shop", text: "Service naddi tbarkalah we haddi chaha", profile: profile("116350933175194839275") },
  ],
  fr: [
    {
      author: "shaun gotenx",
      text: "Je vous recommande vivement ce système de point de vente (POS) ; j'ai longtemps cherché un équipement d'une telle qualité et aussi complet, le tout à un prix avantageux. […] La livraison a été impeccable et aucun élément n'était rayé ou endommagé !!",
      profile: profile("109505931872831335461"),
    },
    {
      author: "Benmbarek Salwa",
      text: "Très bonne expérience avec POSMARKO. Une équipe professionnelle, sérieuse et à l’écoute.\nLe système est pratique, efficace et facile à utiliser. Merci pour votre accompagnement et votre excellent service.\nJe recommande vivement .",
      profile: profile("116955083844081831761"),
    },
    { author: "oumaima Alaoui", text: "Une équipe professionnelle , leur matériel de qualité , des bons prix au marché , je valide", profile: profile("114773393194759664433") },
    {
      author: "Hiba Ezzaoui",
      text: "Très satisfait de mon achat ! L’agence a été réactive, professionnelle et de bon conseil. L’imprimante à tickets fonctionne parfaitement et la livraison s’est bien passée. Je recommande leurs services sans hésitation",
      profile: profile("106988027582903320224"),
    },
    {
      author: "soulimani mohhamed",
      text: "Très satisfait de mon achat chez Posmarko. Le lecteur de code-barres correspond parfaitement à la description […]. J’ai également beaucoup apprécié le suivi après-vente, avec une équipe disponible, professionnelle et à l’écoute. […]",
      profile: profile("104997035649158532658"),
    },
  ],
};
