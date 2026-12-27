"use client";

import { useSite } from "./SiteProvider";

export function SkipLink() {
  const { t } = useSite();
  return <a href="#contenu-principal" className="btn btn-primary fixed start-4 top-3 z-50 -translate-y-24 focus:translate-y-0">{t.nav.skip}</a>;
}
