"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { readAttribution, readMetaCookies } from "@/lib/attribution";
import { formatPhone, validateOrder, type OrderErrors, type OrderField } from "@/lib/order";
import { trackLead } from "@/lib/tracking";
import { CheckIcon, CloseIcon } from "./icons";
import { PackSelector } from "./PackSelector";
import { useSite } from "./SiteProvider";

const emptyValues = { name: "", phone: "", city: "", message: "" };
type Values = typeof emptyValues;
const fieldOrder: OrderField[] = ["pack", "name", "phone", "city", "message"];

/** crypto.randomUUID is missing outside HTTPS, for example when testing from a phone on the local network. */
function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function OrderDialog() {
  const { t, lang, pack, formOpen, formRequest, closeForm } = useSite();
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
  const [failed, setFailed] = useState(false);
  /** The phone number of the saved order. null while the form is still to be sent. */
  const [savedPhone, setSavedPhone] = useState<string | null>(null);

  // A new request from the page: go back to the form.
  const [seenRequest, setSeenRequest] = useState(formRequest);
  if (formRequest !== seenRequest) {
    setSeenRequest(formRequest);
    setSavedPhone(null);
    setFailed(false);
  }

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (formOpen && !element.open) {
      element.showModal();
      heading.current?.focus();
    } else if (!formOpen && element.open) element.close();
  }, [formOpen]);

  const finished = savedPhone !== null;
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
    const { order, errors: found } = validateOrder({ ...values, pack, activity: formRequest?.activity });
    setErrors(found);
    setFailed(false);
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
      saved = false; // Trying again sends the same id, so an order is never counted twice.
    }
    trackLead({ saved, id }, order.pack);
    if (saved) setSavedPhone(order.phone);
    else setFailed(true);
    setSending(false);
    busy.current = false;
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
            {finished ? t.done.title : t.form.title}
          </h2>
          {!finished && <p className="mt-0.5 text-[0.9375rem] leading-snug text-muted">{t.form.lead}</p>}
        </div>
        <button type="button" onClick={closeForm} aria-label={t.form.close} className="-me-2 grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-canvas"><CloseIcon width={24} height={24} /></button>
      </div>

      {savedPhone ? (
        <Done phone={savedPhone} onEdit={() => setSavedPhone(null)} />
      ) : (
        <form noValidate onSubmit={submit}>
          <div className="space-y-4 px-5 pt-4 md:space-y-5 md:px-8 md:pt-6">
            <div id={`${uid}-pack`} tabIndex={-1}><PackSelector name={`${uid}-pack`} source="form" /></div>
            <Field id={`${uid}-name`} label={t.form.name} error={errorText("name")}>
              {(props) => <input {...props} className="field" type="text" autoComplete="name" maxLength={100} value={values.name} onChange={(e) => set("name")(e.target.value)} />}
            </Field>
            <div className="grid gap-4 xs:grid-cols-2 md:gap-5">
              <Field id={`${uid}-phone`} label={t.form.phone} hint={t.form.phoneHint} error={errorText("phone")}>
                {(props) => <input {...props} className="field rtl:text-right" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" maxLength={30} value={values.phone} onChange={(e) => set("phone")(e.target.value)} />}
              </Field>
              <Field id={`${uid}-city`} label={t.form.city} error={errorText("city")}>
                {(props) => <input {...props} className="field" type="text" autoComplete="address-level2" maxLength={80} value={values.city} onChange={(e) => set("city")(e.target.value)} />}
              </Field>
            </div>
            <Field id={`${uid}-message`} label={<>{t.form.message} <span className="font-normal text-muted">({t.form.optional})</span></>} error={errorText("message")}>
              {(props) => <textarea {...props} className="field block resize-y" rows={1} value={values.message} onChange={(e) => set("message")(e.target.value)} />}
            </Field>
          </div>

          <div className="px-5 pt-5 pb-6 md:px-8">
            {/* Trap for bots. Hidden from people and from screen readers. */}
            <div aria-hidden="true" className="absolute -z-10 h-0 w-0 overflow-hidden opacity-0">
              <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
            </div>
            <p role="alert" className="text-[0.9375rem] font-semibold text-error">{hasErrors ? t.form.errorSummary : failed ? t.form.failed : ""}</p>
            <button type="submit" aria-disabled={sending} className={`btn btn-primary w-full text-[1.0625rem] ${hasErrors || failed ? "mt-3" : ""}`}>
              {sending ? t.form.submitting : t.form.submit}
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

function Done({ phone, onEdit }: { phone: string; onEdit: () => void }) {
  const { t, closeForm } = useSite();
  return (
    <div className="px-5 py-8 text-center md:px-8 md:py-10">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-cobalt text-white"><CheckIcon width={30} height={30} /></span>
      <div role="status">
        <p className="mt-5 text-[1.125rem] text-ink">{t.done.text}</p>
        <p dir="ltr" className="mt-1 text-[1.75rem] leading-snug font-semibold text-ink">{formatPhone(phone)}</p>
      </div>
      <p className="mt-2 text-muted">
        {t.done.wrong}{" "}
        <button type="button" onClick={onEdit} className="min-h-11 font-semibold text-cobalt underline underline-offset-4 hover:text-cobalt-deep">{t.done.edit}</button>
      </p>
      <button type="button" onClick={closeForm} className="btn btn-outline mt-5 w-full md:w-auto">{t.done.close}</button>
    </div>
  );
}
