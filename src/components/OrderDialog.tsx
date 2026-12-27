"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { activityIds } from "@/config/offers";
import { readAttribution, readMetaCookies } from "@/lib/attribution";
import { buildWhatsAppMessage, serviceAreaFor, validateOrder, whatsAppUrl, type OrderErrors, type OrderField } from "@/lib/order";
import { trackLead, trackOpenWhatsApp } from "@/lib/tracking";
import { ChevronIcon, CloseIcon, WhatsAppIcon } from "./icons";
import { PackSelector } from "./PackSelector";
import { Receipt } from "./Receipt";
import { useSite } from "./SiteProvider";
import { PendingNote } from "./ui";

const emptyValues = { name: "", phone: "", city: "", activity: "", message: "" };
type Values = typeof emptyValues;
const fieldOrder: OrderField[] = ["pack", "name", "phone", "city", "activity", "message"];

type Outcome = { saved: boolean; message: string; url: string | null };

/** crypto.randomUUID is missing outside HTTPS, for example when testing from a phone on the local network. */
function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function OrderDialog() {
  const { t, lang, pack, formOpen, formRequest, closeForm, whatsAppNumber } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const leadId = useRef<string | null>(null);
  const pressedBackdrop = useRef(false);
  /** A ref, not state: two quick taps arrive before React has re-rendered the button. */
  const busy = useRef(false);
  const uid = useId();

  const [values, setValues] = useState<Values>(emptyValues);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<OrderErrors>({});
  const [sending, setSending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  // A new request from the page: apply the tapped activity and go back to the form.
  const [seenRequest, setSeenRequest] = useState(formRequest);
  if (formRequest !== seenRequest) {
    setSeenRequest(formRequest);
    setOutcome(null);
    if (formRequest?.activity) setValues((current) => ({ ...current, activity: formRequest.activity! }));
  }

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (formOpen && !element.open) {
      element.showModal();
      heading.current?.focus();
    } else if (!formOpen && element.open) element.close();
  }, [formOpen]);

  const finished = outcome !== null;
  useEffect(() => {
    if (!finished) return;
    dialog.current?.scrollTo({ top: 0 });
    heading.current?.focus();
  }, [finished]);

  const set = (field: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    const { order, errors: found } = validateOrder({ ...values, pack });
    setErrors(found);
    if (!order) {
      const first = fieldOrder.find((field) => found[field]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    busy.current = true;
    setSending(true);
    const id = (leadId.current ??= newId());
    let saved = false;
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, id, lang, website, attribution: readAttribution(), ...readMetaCookies() }),
        signal: AbortSignal.timeout(8000),
      });
      saved = response.ok && ((await response.json()) as { saved?: boolean }).saved === true;
    } catch {
      saved = false; // The customer can still order: the WhatsApp message carries everything.
    }
    trackLead({ saved, id }, order.pack);

    const message = buildWhatsAppMessage(order, t.activities.items[order.activity].name, lang);
    const url = whatsAppNumber ? whatsAppUrl(whatsAppNumber, message) : null;
    setOutcome({ saved, message, url });
    setSending(false);
    busy.current = false;
    if (url) {
      // Browsers may refuse this after a network call. The button on the next screen always works.
      const opened = window.open(url, "_blank");
      if (opened) {
        opened.opener = null;
        trackOpenWhatsApp(order.pack);
      }
    }
  }

  const errorText = (field: OrderField) => (errors[field] ? t.form.errors[field] : undefined);
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <dialog
      ref={dialog}
      className="order-dialog overscroll-contain"
      aria-labelledby={`${uid}-title`}
      onClose={closeForm}
      onMouseDown={(event) => { pressedBackdrop.current = event.target === dialog.current; }}
      onClick={(event) => { if (pressedBackdrop.current && event.target === dialog.current) closeForm(); }}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-white px-5 py-3.5 md:px-8 md:py-5">
        <div>
          <h2 id={`${uid}-title`} ref={heading} tabIndex={-1} className="text-[1.375rem] leading-snug outline-none md:text-[1.625rem]">
            {outcome ? (outcome.url ? t.done.title : t.form.title) : t.form.title}
          </h2>
          {!outcome && <p className="mt-0.5 text-[0.9375rem] leading-snug text-muted">{t.form.lead}</p>}
        </div>
        <button type="button" onClick={closeForm} aria-label={t.form.close} className="-me-2 grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-canvas"><CloseIcon width={24} height={24} /></button>
      </div>

      {outcome ? (
        <Done outcome={outcome} onEdit={() => setOutcome(null)} />
      ) : (
        <form noValidate onSubmit={submit} className="grid md:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="space-y-5 px-5 pt-5 md:px-8 md:pt-7">
            <div id={`${uid}-pack`} tabIndex={-1}><PackSelector name={`${uid}-pack`} source="form" /></div>
            <div className="grid gap-5 lg:grid-cols-2">
              <Field id={`${uid}-name`} label={t.form.name} error={errorText("name")}>
                {(props) => <input {...props} className="field" type="text" autoComplete="name" maxLength={100} value={values.name} onChange={(e) => set("name")(e.target.value)} />}
              </Field>
              <Field id={`${uid}-phone`} label={t.form.phone} hint={t.form.phoneHint} error={errorText("phone")}>
                {(props) => <input {...props} className="field rtl:text-right" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" maxLength={30} value={values.phone} onChange={(e) => set("phone")(e.target.value)} />}
              </Field>
              <Field id={`${uid}-city`} label={t.form.city} error={errorText("city")}>
                {(props) => <input {...props} className="field" type="text" autoComplete="address-level2" maxLength={80} value={values.city} onChange={(e) => set("city")(e.target.value)} />}
              </Field>
              <Field id={`${uid}-activity`} label={t.form.activity} error={errorText("activity")}>
                {(props) => (
                  <span className="relative block">
                    <select {...props} className="field" value={values.activity} onChange={(e) => set("activity")(e.target.value)}>
                      <option value="" disabled>{t.form.activityPlaceholder}</option>
                      {activityIds.map((id) => <option key={id} value={id}>{t.activities.items[id].name}</option>)}
                    </select>
                    <ChevronIcon className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink" />
                  </span>
                )}
              </Field>
            </div>
            <Field id={`${uid}-message`} label={<>{t.form.message} <span className="font-normal text-muted">({t.form.optional})</span></>} error={errorText("message")}>
              {(props) => <textarea {...props} className="field min-h-[4.75rem] resize-y" rows={2} value={values.message} onChange={(e) => set("message")(e.target.value)} />}
            </Field>
          </div>

          <div className="mt-6 bg-canvas px-5 py-6 md:row-span-2 md:mt-0 md:border-s md:border-line md:px-7 md:py-8">
            <Receipt service={serviceAreaFor(values.city)} />
          </div>

          <div className="px-5 py-6 md:px-8 md:pt-5 md:pb-7">
            {/* Trap for bots. Hidden from people and from screen readers. */}
            <div aria-hidden="true" className="absolute -z-10 h-0 w-0 overflow-hidden opacity-0">
              <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
            </div>
            <p role="alert" className="text-[0.9375rem] font-semibold text-error">{hasErrors ? t.form.errorSummary : ""}</p>
            <button type="submit" aria-disabled={sending} className={`btn btn-wa w-full text-[1.0625rem] ${hasErrors ? "mt-3" : ""}`}>
              <WhatsAppIcon />{sending ? t.form.submitting : t.form.submit}
            </button>
            <p className="mt-3 text-[0.875rem] leading-relaxed text-muted">{t.form.privacy}</p>
          </div>
        </form>
      )}
    </dialog>
  );
}

function Field({ id, label, hint, error, children }: {
  id: string; label: ReactNode; hint?: string; error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
}) {
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold text-ink">{label}</label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": note ? `${id}-note` : undefined })}
      {note && <p id={`${id}-note`} className={`mt-1 text-[0.875rem] leading-snug ${error ? "font-semibold text-error" : "text-muted"}`}>{note}</p>}
    </div>
  );
}

function Done({ outcome, onEdit }: { outcome: Outcome; onEdit: () => void }) {
  const { t, lang, pack, showPlaceholders } = useSite();
  const [copied, setCopied] = useState(false);
  const { saved, url, message } = outcome;
  const text = url ? (saved ? t.done.saved : t.done.notSaved) : saved ? t.done.noNumberSaved : t.done.noNumberNotSaved;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false); // The message stays visible and selectable.
    }
  }

  return (
    <div className="grid gap-7 px-5 py-6 md:grid-cols-2 md:gap-10 md:px-8 md:py-9">
      <div>
        <p role="status" className="text-[1.125rem] text-ink">{text}</p>
        {url ? (
          <>
            <p className="mt-4 text-[0.9375rem] text-muted">{t.done.hint}</p>
            <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => trackOpenWhatsApp(pack)} className="btn btn-wa mt-3 w-full text-[1.0625rem]"><WhatsAppIcon />{t.done.open}</a>
          </>
        ) : (
          showPlaceholders && <p className="mt-4"><PendingNote label={t.done.noNumber} value="BUSINESS_WHATSAPP_NUMBER" /></p>
        )}
        <button type="button" onClick={onEdit} className="mt-4 min-h-11 font-semibold text-cobalt underline underline-offset-4 hover:text-cobalt-deep">{t.done.edit}</button>
      </div>
      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{t.done.preview}</h3>
          <button type="button" onClick={copy} className="min-h-11 text-[0.9375rem] font-semibold text-cobalt underline underline-offset-4 hover:text-cobalt-deep">
            <span aria-live="polite">{copied ? t.done.copied : t.done.copy}</span>
          </button>
        </div>
        <p dir={lang === "ar" ? "rtl" : "ltr"} className="mt-1 rounded-md border border-line bg-canvas p-4 text-[0.9375rem] leading-relaxed break-words whitespace-pre-line text-ink">{message}</p>
      </div>
    </div>
  );
}
