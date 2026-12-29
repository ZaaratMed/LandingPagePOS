/** Settings read from environment variables (see .env.example). Server side only. */
export function readEnv(env: NodeJS.ProcessEnv = process.env) {
  const pixel = env.META_PIXEL_ID?.trim() ?? "";
  // Vercel gives the main address of the site, so SITE_URL is optional there.
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  return {
    META_PIXEL_ID: /^\d{8,20}$/.test(pixel) ? pixel : null,
    SITE_URL: (env.SITE_URL?.trim() || (vercel ? `https://${vercel}` : "http://localhost:3000")).replace(/\/+$/, ""),
    SHOW_PLACEHOLDERS: env.SHOW_PLACEHOLDERS?.trim().toLowerCase() !== "false",
  };
}
