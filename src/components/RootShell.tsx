import type { ReactNode } from "react";
import { MetaPixel } from "./MetaPixel";
import { readEnv } from "@/config/env";
import type { Lang } from "@/lib/order";
import { fontVariables } from "@/app/fonts";
import "@/app/globals.css";

export function RootShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { META_PIXEL_ID } = readEnv();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={fontVariables} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        {children}
        {META_PIXEL_ID && <MetaPixel id={META_PIXEL_ID} />}
      </body>
    </html>
  );
}
