import type { MetadataRoute } from "next";
import { readEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${readEnv().SITE_URL}/sitemap.xml` };
}
