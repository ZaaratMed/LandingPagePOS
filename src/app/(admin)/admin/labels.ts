import type { LeadStatus } from "@/lib/lead-store";

export const statusLabels: Record<LeadStatus, string> = {
  new: "جديد",
  called: "تم الاتصال",
  confirmed: "مؤكد",
  cancelled: "ملغى",
};
export const statusOrder: LeadStatus[] = ["new", "called", "confirmed", "cancelled"];
