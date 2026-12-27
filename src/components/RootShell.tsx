import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { MetaPixel } from "./MetaPixel";
import { readEnv } from "@/config/env";
import type { Lang } from "@/lib/order";
import "@/app/globals.css";

/**
 * Cairo for Arabic, IBM Plex Sans for French (applied by language in globals.css).
 * Both are declared here, once: the language changes without a reload, and declaring them
 * in each layout made browsers download Cairo twice.
 */
const arabic = Cairo({ subsets: ["arabic", "latin"], display: "swap", variable: "--font-arabic" });
const french = IBM_Plex_Sans_Arabic({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--font-french" });

export function RootShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { META_PIXEL_ID } = readEnv();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${arabic.variable} ${french.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {children}
        {META_PIXEL_ID && <MetaPixel id={META_PIXEL_ID} />}
      </body>
    </html>
  );
}
