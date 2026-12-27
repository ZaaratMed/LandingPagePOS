import type { MetadataRoute } from "next";
import { readEnv } from "@/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const { SITE_URL } = readEnv();
  const languages = { ar: `${SITE_URL}/`, fr: `${SITE_URL}/fr` };
  return [languages.ar, languages.fr].map((url) => ({ url, alternates: { languages } }));
}
