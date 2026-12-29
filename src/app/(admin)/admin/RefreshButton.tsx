"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { RefreshIcon } from "@/components/icons";

/**
 * Loads new orders on demand, and each time this page is brought back to the front.
 * No timer: a dashboard left open would keep the free database awake day and night and use up its monthly allowance.
 */
export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") startTransition(() => router.refresh());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);
  return (
    <button type="button" onClick={() => startTransition(() => router.refresh())} aria-busy={pending}
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-white px-3.5 font-semibold text-ink hover:border-ink">
      <RefreshIcon className={pending ? "animate-spin" : ""} />تحديث
    </button>
  );
}
