/**
 * French copy. Its shape is the reference: ar.ts must provide exactly the same keys,
 * otherwise TypeScript refuses to build.
 *
 * {occasionPrice} {neufPrice} {occasionWarranty} {neufWarranty} are filled from
 * src/config/offers.ts, so no price is ever typed by hand here.
 * Non-breaking spaces before ? : ! ; and inside « » are added automatically.
 */
export const fr = {
  meta: {
    title: "Caisse enregistreuse tactile complète au Maroc",
    description:
      "Écran tactile, imprimante thermique, tiroir-caisse et logiciel de caisse dans un seul pack. Occasion à {occasionPrice} ou Neuf à partir de {neufPrice}. Installation à Fès et environs, accompagnement à distance ailleurs au Maroc.",
  },
  nav: {
    label: "Navigation principale",
    included: "Contenu du pack",
    offers: "Packs et prix",
    process: "Comment ça marche",
    faq: "Questions",
    order: "Commander",
    language: "Langue",
    skip: "Aller au contenu",
  },
  pending: { suffix: "à compléter", name: "Nom de l'entreprise", photo: "Photo temporaire", packPhoto: "Photo de ce pack" },
  packs: {
    occasion: {
      name: "Pack Occasion",
      short: "Occasion",
      warranty: "Garantie {occasionWarranty}",
      suits: "Vous voulez vous équiper avec le budget le plus bas.",
      cta: "Commander le Pack Occasion",
    },
    neuf: {
      name: "Pack Neuf",
      short: "Neuf",
      warranty: "Garantie {neufWarranty}",
      suits: "Vous préférez du matériel neuf et une garantie plus longue.",
      cta: "Commander le Pack Neuf",
    },
    priceLabel: "Prix du pack",
    fromLabel: "À partir de",
    choose: "Choisissez votre pack",
  },
  hero: {
    title: "Équipez votre commerce avec une solution de caisse complète",
    lead: "Écran tactile, imprimante, tiroir-caisse et logiciel dans un seul pack. Nous configurons tout et vous montrons comment l'utiliser.",
    facts: { delivery: "Livraison au Maroc", setup: "Configuration incluse", help: "Formation et aide", warranty: "Garantie sur tout le pack" },
    reassurance: "Aucun paiement sur ce site. Nous vous contactons d'abord pour confirmer les détails.",
  },
  components: {
    screen: {
      name: "Écran tactile",
      short: "Écran tactile",
      text: "Le poste de travail du caissier. Il affiche le logiciel et se commande au doigt.",
    },
    printer: {
      name: "Imprimante thermique",
      short: "Imprimante",
      text: "Elle imprime le ticket à remettre au client, sur papier thermique et sans encre.",
    },
    drawer: {
      name: "Tiroir-caisse",
      short: "Tiroir-caisse",
      text: "Billets et pièces rangés au même endroit, à portée de main du caissier.",
    },
    software: {
      name: "Logiciel de caisse",
      short: "Logiciel",
      text: "C'est avec lui que vous enregistrez vos ventes. Nous le configurons, puis nous vous formons à son utilisation.",
    },
  },
  included: {
    title: "Ce que contient votre pack",
    lead: "Le contenu est le même en Occasion et en Neuf. Ce qui change : l'état du matériel, la garantie et le prix.",
    setup: "La configuration et la mise en service font partie des deux packs.",
    pendingLabels: { printer: "Modèle et largeur du papier", software: "Nom du logiciel" },
  },
  offers: {
    title: "Occasion ou Neuf ? Comparez, puis choisissez",
    warranty: "Garantie",
    contents: "Contenu",
    setup: "Configuration et mise en service",
    suits: "Pour vous si",
    cta: "Commander",
    note: "« À partir de » signifie que le prix final du Pack Neuf vous est confirmé avant la commande.",
  },
  reviews: {
    title: "Ce que disent nos clients",
    lead: "Des avis laissés par nos clients sur notre fiche Google.",
    count: "{reviewCount} avis Google",
    all: "Tous les avis",
    stars: "5 étoiles sur 5",
  },
  process: {
    title: "De la commande à la mise en route",
    lead: "Le déroulement dépend de votre ville.",
    fes: {
      title: "Fès et ses environs",
      tag: "Installation dans votre commerce",
      steps: [
        { title: "Vous commandez", text: "Vous choisissez un pack et remplissez un court formulaire." },
        { title: "Nous vous contactons", text: "Nous confirmons ensemble les détails." },
        { title: "Nous livrons et installons", text: "Le matériel est monté sur place, dans votre commerce." },
        { title: "Nous configurons et expliquons", text: "Vous apprenez à utiliser le logiciel sur votre propre caisse." },
      ],
    },
    remote: {
      title: "Autres villes du Maroc",
      tag: "Accompagnement à distance",
      steps: [
        { title: "Vous commandez", text: "Vous choisissez un pack et remplissez un court formulaire." },
        { title: "Nous confirmons les détails", text: "Pack, adresse et modalités de livraison." },
        { title: "Nous préparons le pack", text: "Le matériel est préconfiguré avant l'envoi." },
        { title: "Nous organisons la livraison", text: "Le pack part vers votre ville." },
        { title: "Nous vous accompagnons à distance", text: "Assistance et formation à l'utilisation du logiciel." },
      ],
    },
  },
  activities: {
    title: "À quels commerces convient cette caisse ?",
    lead: "Touchez votre activité pour commencer votre demande.",
    items: {
      cafe: { name: "Café", text: "Des boissons servies du matin au soir." },
      restaurant: { name: "Restaurant", text: "De nombreux plats, chacun à son prix." },
      snack: { name: "Snack", text: "Des commandes rapides aux heures de pointe." },
      minimarket: { name: "Minimarket", text: "Du passage en caisse toute la journée." },
      grocery: { name: "Épicerie", text: "Beaucoup de petites ventes à enregistrer." },
      clothing: { name: "Prêt-à-porter", text: "Un ticket clair à remettre à chaque client." },
      cosmetics: { name: "Cosmétiques", text: "De nombreux articles, des prix variés." },
      electronics: { name: "Électronique", text: "Des achats pour lesquels le client attend un ticket." },
      other: { name: "Autre commerce", text: "Librairie, décoration, quincaillerie… parlez-nous du vôtre." },
    },
  },
  demo: {
    title: "Voyez la caisse en fonctionnement",
    lead: "Le matériel réel et l'utilisation du logiciel, en vidéo.",
    play: "Lire la vidéo",
    pending: "Vidéo de démonstration",
  },
  support: {
    title: "Garantie et accompagnement",
    lead: "Ce à quoi vous avez droit, selon votre pack et votre ville.",
    terms: "Conditions de garantie (pièces couvertes, exclusions)",
    termsNote: "Nous précisons avec vous les conditions de garantie au moment de confirmer la commande.",
    tableTitle: "Services selon votre ville",
    serviceHead: "Service",
    fesHead: "Fès et environs",
    remoteHead: "Autres villes",
    rows: [
      { name: "Livraison", fes: "Dans votre commerce", remote: "Envoi vers votre ville" },
      { name: "Installation", fes: "Sur place", remote: "Assistance à distance" },
      { name: "Configuration", fes: "Sur place", remote: "Avant l'envoi, puis à distance" },
      { name: "Formation", fes: "Pratique, sur place", remote: "À distance" },
    ],
  },
  faq: {
    title: "Vos questions avant de commander",
    items: [
      {
        q: "Que contient le pack complet ?",
        a: "Un écran tactile, une imprimante thermique, un tiroir-caisse et le logiciel de caisse, avec la configuration et la mise en service. Le contenu est le même en Occasion et en Neuf.",
      },
      {
        q: "Quelle est la différence entre Neuf et Occasion ?",
        a: "Le Pack Occasion est composé de matériel déjà utilisé : il coûte {occasionPrice} et il est garanti {occasionWarranty}. Le Pack Neuf est composé de matériel neuf : il est proposé à partir de {neufPrice} et il est garanti {neufWarranty}.",
      },
      {
        q: "Quelle est la durée de garantie ?",
        a: "{occasionWarranty} pour le Pack Occasion et {neufWarranty} pour le Pack Neuf.",
        pending: "warrantyTerms",
      },
      {
        q: "Est-ce que vous livrez dans toutes les villes du Maroc ?",
        a: "Nous livrons à Fès et ses environs, ainsi que dans les autres villes du Maroc. Les modalités de livraison sont confirmées avec vous avant l'envoi.",
        pending: "deliveryTerms",
      },
      {
        q: "Est-ce que l'installation est incluse ?",
        a: "À Fès et ses environs, nous installons le matériel dans votre commerce. Dans les autres villes, nous ne nous déplaçons pas : le matériel arrive préconfiguré et nous vous guidons à distance.",
      },
      {
        q: "Comment fonctionne la configuration à distance ?",
        a: "Nous préconfigurons le matériel avant l'envoi. Une fois la caisse chez vous, nous terminons la configuration avec vous à distance et nous vous expliquons comment utiliser le logiciel.",
      },
      {
        q: "Est-ce que le logiciel est inclus ?",
        a: "Oui, le logiciel de caisse et sa configuration font partie des deux packs.",
        pending: "softwareLicence",
      },
      {
        q: "Comment passer une commande ?",
        a: "Choisissez un pack, remplissez le formulaire, puis envoyez votre demande. Nous vous contactons ensuite pour confirmer.",
      },
    ],
    pendingLabels: {
      warrantyTerms: "Pièces couvertes et exclusions",
      deliveryTerms: "Frais et délais de livraison",
      softwareLicence: "Licence unique ou abonnement",
    },
  },
  final: {
    title: "Choisissez votre pack et laissez-nous vous accompagner",
    lead: "Nous préparons le matériel, nous configurons le logiciel et nous vous montrons comment l'utiliser.",
  },
  footer: {
    place: "Fès, Maroc",
    summary: "Packs caisse tactile, neufs et d'occasion, pour les commerces au Maroc.",
  },
  form: {
    title: "Votre commande",
    lead: "Laissez vos coordonnées, nous vous contacterons pour confirmer.",
    close: "Fermer",
    name: "Nom complet",
    phone: "Téléphone",
    phoneHint: "Exemple : 06\u00A012\u00A034\u00A056\u00A078",
    city: "Ville",
    message: "Message",
    optional: "facultatif",
    submit: "Envoyer ma demande",
    submitting: "Envoi…",
    privacy: "Nous utilisons ces informations pour vous contacter au sujet de votre demande.",
    errorSummary: "Vérifiez les champs signalés.",
    failed: "Votre demande n'a pas pu être envoyée. Vérifiez votre connexion internet, puis réessayez.",
    errors: {
      name: "Indiquez votre nom complet.",
      phone: "Indiquez un numéro valide, par exemple 06\u00A012\u00A034\u00A056\u00A078.",
      city: "Indiquez votre ville.",
      pack: "Choisissez un pack.",
      message: "Votre message est trop long (500 caractères maximum).",
    },
  },
  done: {
    title: "Votre demande est bien reçue",
    text: "Nous vous contacterons à ce numéro pour confirmer :",
    wrong: "Ce numéro n'est pas le bon ?",
    edit: "Modifier mes informations",
    close: "Revenir à la page",
  },
};

export type Dictionary = typeof fr;
