"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultPack, isPackId, type ActivityId, type PackId } from "@/config/offers";
import { business } from "@/config/business";
import { dictionaries, type Dictionary } from "@/content";
import { captureAttribution } from "@/lib/attribution";
import type { Lang } from "@/lib/order";
import { trackOpenForm, trackSelectPack } from "@/lib/tracking";

export interface SiteSettings {
  whatsAppNumber: string | null;
  showPlaceholders: boolean;
}

export interface FormRequest {
  activity: ActivityId | null;
}

interface SiteState extends SiteSettings {
  lang: Lang;
  t: Dictionary;
  setLang: (lang: Lang) => void;
  pack: PackId;
  selectPack: (pack: PackId, source: string) => void;
  formOpen: boolean;
  /** Changes every time a button opens the form; carries the activity that was tapped, if any. */
  formRequest: FormRequest | null;
  openForm: (options: { source: string; pack?: PackId; activity?: ActivityId }) => void;
  closeForm: () => void;
}

const SiteContext = createContext<SiteState | null>(null);
export function useSite(): SiteState {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside SiteProvider");
  return value;
}

/** Opening the form adds this hash, so the phone's Back button closes the form, not the page. */
const FORM_HASH = "#commande";

/** Which section is at the top of the screen, to stay on it when the language changes. */
function readingPosition() {
  const sections = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
  const current = sections.filter((section) => section.getBoundingClientRect().top <= 120).pop();
  if (!current) return null;
  const box = current.getBoundingClientRect();
  return { id: current.id, progress: -box.top / box.height };
}

export function pageTitle(lang: Lang): string {
  const name = business.name?.[lang];
  const { title } = dictionaries[lang].meta;
  return name ? `${title} | ${name}` : title;
}

export function SiteProvider({ initialLang, settings, children }: { initialLang: Lang; settings: SiteSettings; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [pack, setPack] = useState<PackId>(defaultPack);
  const [formOpen, setFormOpen] = useState(false);
  const [formRequest, setFormRequest] = useState<FormRequest | null>(null);
  const position = useRef<ReturnType<typeof readingPosition>>(null);

  useEffect(() => {
    captureAttribution();
    const wanted = new URLSearchParams(window.location.search).get("pack");
    // The page is prerendered: the URL can only be read once it is in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isPackId(wanted)) setPack(wanted);
    if (window.location.hash === FORM_HASH) setFormOpen(true);
    const onPopState = () => setFormOpen(window.location.hash === FORM_HASH);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const setLang = useCallback((next: Lang) => {
    position.current = readingPosition();
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    const { search, hash } = window.location;
    window.history.replaceState(null, "", `${next === "fr" ? "/fr" : "/"}${search}${hash}`);
    setLangState(next);
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = pageTitle(lang);
    document.querySelector('meta[name="description"]')?.setAttribute("content", dictionaries[lang].meta.description);
    const saved = position.current;
    position.current = null;
    if (!saved) return;
    const section = document.getElementById(saved.id);
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY + saved.progress * section.offsetHeight;
    window.scrollTo({ top, behavior: "instant" });
  }, [lang]);

  const selectPack = useCallback((next: PackId, source: string) => {
    setPack(next);
    trackSelectPack(next, source);
  }, []);

  const openForm = useCallback<SiteState["openForm"]>(
    ({ source, pack: nextPack, activity }) => {
      if (nextPack) setPack(nextPack);
      setFormRequest({ activity: activity ?? null });
      setFormOpen(true);
      if (window.location.hash !== FORM_HASH) window.history.pushState(null, "", FORM_HASH);
      trackOpenForm(nextPack ?? pack, source);
    },
    [pack],
  );

  const closeForm = useCallback(() => {
    setFormOpen(false);
    // Remove the hash without leaving a dead entry that would reopen the form.
    if (window.location.hash === FORM_HASH) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const value = useMemo<SiteState>(
    () => ({ ...settings, lang, t: dictionaries[lang], setLang, pack, selectPack, formOpen, formRequest, openForm, closeForm }),
    [settings, lang, setLang, pack, selectPack, formOpen, formRequest, openForm, closeForm],
  );
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
