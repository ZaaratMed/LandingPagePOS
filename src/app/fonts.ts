import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";

/**
 * Cairo for Arabic, IBM Plex Sans for French (applied by language in globals.css).
 * Both are declared here, once: the language changes without a reload, and declaring them
 * in each layout made browsers download Cairo twice.
 */
const arabic = Cairo({ subsets: ["arabic", "latin"], display: "swap", variable: "--font-arabic" });
const french = IBM_Plex_Sans_Arabic({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--font-french" });

export const fontVariables = `${arabic.variable} ${french.variable}`;
