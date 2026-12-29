import { Activities } from "./Activities";
import { Demo } from "./Demo";
import { Faq } from "./Faq";
import { FinalCta, Footer } from "./FinalCta";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Included } from "./Included";
import { Offers } from "./Offers";
import { OrderDialog } from "./OrderDialog";
import { Process } from "./Process";
import { Reviews } from "./Reviews";
import { SiteProvider } from "./SiteProvider";
import { SkipLink } from "./SkipLink";
import { StickyOrderBar } from "./StickyOrderBar";
import { Support } from "./Support";
import { readEnv } from "@/config/env";
import type { Lang } from "@/lib/order";
import { structuredData } from "@/lib/seo";

export function LandingPage({ lang }: { lang: Lang }) {
  const env = readEnv();
  return (
    <SiteProvider initialLang={lang} settings={{ showPlaceholders: env.SHOW_PLACEHOLDERS }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(lang)).replace(/</g, "\\u003c") }} />
      <SkipLink />
      <Header />
      <main id="contenu-principal">
        <Hero />
        <Included />
        <Offers />
        <Reviews />
        <Process />
        <Activities />
        <Demo />
        <Support />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <StickyOrderBar />
      <OrderDialog />
    </SiteProvider>
  );
}
