"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { LeadStatus } from "@/lib/lead-store";
import { changeStatus } from "./actions";
import { statusLabels, statusOrder } from "./labels";

const looks: Record<LeadStatus, string> = {
  new: "border-cobalt bg-cobalt text-white",
  called: "border-cobalt bg-cobalt-tint text-cobalt-deep",
  confirmed: "border-ink bg-ink text-white",
  cancelled: "border-line-strong bg-canvas text-muted",
};

export function StatusSelect({ id, status, name }: { id: string; status: LeadStatus; name: string }) {
  const [shown, setShown] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  const change = (next: LeadStatus) =>
    startTransition(async () => {
      setShown(next);
      setFailed(!(await changeStatus(id, next).catch(() => false)));
    });

  return (
    <div>
      <div className="relative">
        <select value={shown} aria-label={`حالة طلب ${name}`} aria-busy={pending} onChange={(event) => change(event.target.value as LeadStatus)}
          className={`min-h-11 w-full appearance-none rounded-md border-[1.5px] ps-3.5 pe-9 font-semibold ${looks[shown]}`}>
          {statusOrder.map((value) => <option key={value} value={value} className="bg-white text-ink">{statusLabels[value]}</option>)}
        </select>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          className={`pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 ${shown === "new" || shown === "confirmed" ? "text-white" : "text-ink"}`}><path d="m6 9 6 6 6-6" /></svg>
      </div>
      <p role="alert" className="text-[0.875rem] font-semibold text-error">{failed ? "لم يُحفظ التغيير. حاول مرة أخرى." : ""}</p>
    </div>
  );
}
