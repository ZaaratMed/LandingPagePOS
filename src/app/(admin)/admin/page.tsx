import type { ReactNode } from "react";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { dictionaries } from "@/content";
import { isSignedIn } from "@/lib/admin";
import { MIN_PASSWORD, readAdminPassword, telegramCode } from "@/lib/admin-session";
import { isLeadStatus, type Lead, type LeadStatus, type LeadStore } from "@/lib/lead-store";
import { getLeadStore } from "@/lib/leads";
import { formatPhone, formatPrice, packLabel } from "@/lib/order";
import { botName, linkedChat, readTelegramToken } from "@/lib/telegram";
import { logout } from "./actions";
import { statusLabels, statusOrder } from "./labels";
import { LoginForm } from "./LoginForm";
import { RefreshButton } from "./RefreshButton";
import { StatusSelect } from "./StatusSelect";
import { TelegramPanel } from "./TelegramPanel";

export const dynamic = "force-dynamic";

const PER_PAGE = 50;
type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminPage({ searchParams }: { searchParams: Search }) {
  if (!readAdminPassword()) {
    return <Card title="لوحة الطلبات مغلقة"><p className="mt-3">أضف كلمة السر في <code dir="ltr" className="font-semibold text-ink">ADMIN_PASSWORD</code> ({MIN_PASSWORD} حرفاً على الأقل)، ثم أعد نشر الموقع.</p></Card>;
  }
  if (!(await isSignedIn())) return <Card title="لوحة الطلبات"><LoginForm /></Card>;

  const query = await searchParams;
  const status = isLeadStatus(query.status) ? query.status : undefined;
  const page = Math.min(Math.max(Number.parseInt(String(query.page ?? "1"), 10) || 1, 1), 10_000);
  const data = await load(status, page);
  if (typeof data === "string") {
    return <Card title="تعذّر تحميل الطلبات"><p role="alert" className="mt-3">{data}</p><div className="mt-5"><RefreshButton /></div></Card>;
  }

  const { counts, leads, more, telegram } = data;
  /** Anything to do about Telegram is shown first; once it works, it goes below the orders. */
  const telegramWorks = telegram?.state === "linked" && !telegram.failed;
  const all = statusOrder.reduce((sum, key) => sum + counts[key], 0);
  const href = (nextStatus?: LeadStatus, nextPage = 1) => {
    const params = new URLSearchParams({ ...(nextStatus ? { status: nextStatus } : {}), ...(nextPage > 1 ? { page: String(nextPage) } : {}) });
    return params.size ? `/admin?${params}` : "/admin";
  };
  const tab = (key: LeadStatus | undefined, label: string, total: number) => (
    <li key={label}>
      <a href={href(key)} aria-current={status === key ? "page" : undefined}
        className={`flex min-h-11 items-center gap-2 rounded-md border px-3.5 font-semibold whitespace-nowrap ${status === key ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
        {label}<span className={status === key ? "" : "text-muted"}>{total}</span>
      </a>
    </li>
  );

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
          <h1 className="text-[1.375rem] leading-snug">الطلبات</h1>
          <div className="flex items-center gap-2">
            <RefreshButton />
            <form action={logout}><button type="submit" className="min-h-11 px-2 font-semibold text-muted underline underline-offset-4 hover:text-ink">خروج</button></form>
          </div>
        </div>
      </header>
      <main className="shell py-5 md:py-8">
        {telegram && !telegramWorks && <div className="mb-5"><TelegramPanel {...telegram} /></div>}
        <nav aria-label="تصفية الطلبات" className="-mx-5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
          <ul className="flex w-max gap-2">
            {tab(undefined, "الكل", all)}
            {statusOrder.map((key) => tab(key, statusLabels[key], counts[key]))}
          </ul>
        </nav>
        {leads.length === 0 ? (
          <p className="mt-6 rounded-md border border-line bg-white px-5 py-10 text-center">
            {all === 0 ? "لا توجد طلبات بعد. كل طلب يُرسل من الصفحة سيظهر هنا." : "لا توجد طلبات هنا."}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">{leads.map((lead) => <LeadRow key={lead.id} lead={lead} />)}</ul>
        )}
        {(page > 1 || more) && (
          <nav aria-label="صفحات الطلبات" className="mt-6 flex justify-between gap-3">
            {page > 1 ? <a href={href(status, page - 1)} className="btn btn-outline">الأحدث</a> : <span />}
            {more && <a href={href(status, page + 1)} className="btn btn-outline">الأقدم</a>}
          </nav>
        )}
        {telegram && telegramWorks && <div className="mt-6"><TelegramPanel {...telegram} /></div>}
      </main>
    </>
  );
}

/** The orders to show, or the reason why they cannot be shown. */
async function load(status: LeadStatus | undefined, page: number) {
  const store = getLeadStore();
  if (!store) return "قاعدة البيانات غير موصولة بالموقع، ولا يمكن تسجيل أي طلب حتى تُوصَل (DATABASE_URL).";
  try {
    const [counts, found, telegram] = await Promise.all([
      store.counts(),
      store.list({ status, offset: (page - 1) * PER_PAGE, limit: PER_PAGE + 1 }),
      loadTelegram(store),
    ]);
    return { counts, leads: found.slice(0, PER_PAGE), more: found.length > PER_PAGE, telegram };
  } catch (error) {
    console.error("[admin] list:", String(error));
    return "قاعدة البيانات لا تجيب الآن. حاول مرة أخرى بعد لحظات.";
  }
}

/** null while no bot is configured (TELEGRAM_BOT_TOKEN): the dashboard then says nothing about Telegram. */
async function loadTelegram(store: LeadStore) {
  const token = readTelegramToken();
  const password = readAdminPassword();
  if (!token || !password) return process.env.TELEGRAM_BOT_TOKEN?.trim() ? { state: "invalid" as const } : null;
  const chat = await linkedChat(store, token);
  if (chat) return { state: "linked" as const, name: chat.name, failed: chat.failed === true };
  try {
    return { state: "unlinked" as const, link: `https://t.me/${await botName(token)}?start=${telegramCode(token, password)}` };
  } catch (error) {
    console.error("[telegram] bot:", String(error));
    return { state: "invalid" as const };
  }
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-sm rounded-md border border-line bg-white p-6 shadow-frame md:p-8">
        <p dir="ltr" className="text-end text-[0.9375rem] font-semibold text-muted">POSMARKO</p>
        <h1 className="mt-1 text-[1.5rem]">{title}</h1>
        {children}
      </div>
    </main>
  );
}

/* Morocco has been on GMT all year since 20 September 2026. Written as UTC, because a server whose
   time zone list is older still adds an hour to "Africa/Casablanca". */
const zone = "UTC";
const day = new Intl.DateTimeFormat("ar-MA", { day: "numeric", month: "long", timeZone: zone });
const time = new Intl.DateTimeFormat("fr-MA", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone });

function received(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const label = day.format(date);
  if (label === day.format(now)) return `اليوم ${time.format(date)}`;
  if (label === day.format(new Date(now.getTime() - 86_400_000))) return `أمس ${time.format(date)}`;
  return `${label}، ${time.format(date)}`;
}

/** Which ad brought this customer, when the link said so. */
const campaign = (lead: Lead) => [lead.utm_source, lead.utm_campaign].filter(Boolean).join(" / ") || (lead.fbclid ? "Facebook / Instagram" : null);

function LeadRow({ lead }: { lead: Lead }) {
  const source = campaign(lead);
  const activity = lead.activityId ? dictionaries.ar.activities.items[lead.activityId]?.name : null;
  const price = formatPrice(lead.price, "ar");
  return (
    <li className={`grid grid-cols-1 gap-x-6 gap-y-3 rounded-md border bg-white p-4 md:grid-cols-[1.1fr_1fr_auto] md:items-start md:p-5 ${lead.status === "new" ? "border-cobalt" : "border-line"}`}>
      <div className="min-w-0">
        <h2 className="text-[1.125rem] leading-snug wrap-anywhere"><bdi>{lead.name}</bdi></h2>
        <p className="mt-0.5 wrap-anywhere"><bdi>{lead.city}</bdi>{activity && <> · {activity}</>}</p>
        <p className="mt-0.5 text-[0.9375rem] text-muted"><time dateTime={lead.receivedAt}>{received(lead.receivedAt)}</time></p>
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-ink">{lead.packId ? packLabel(lead.packId, "ar") : <bdi>{lead.pack}</bdi>}</p>
        <p>{lead.priceFrom ? `ابتداءً من ${price}` : price}</p>
        {source && <p className="mt-0.5 text-[0.9375rem] wrap-anywhere text-muted">الإعلان: <bdi>{source}</bdi></p>}
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2 md:w-80">
        <a href={`tel:${lead.phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-[1.5px] border-ink px-2 font-semibold whitespace-nowrap text-ink hover:bg-ink hover:text-white">
          <PhoneIcon width={18} height={18} /><span dir="ltr">{formatPhone(lead.phone)}</span>
        </a>
        <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`واتساب ${lead.name}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-[1.5px] border-wa px-2 font-semibold text-wa hover:bg-wa hover:text-white">
          <WhatsAppIcon width={18} height={18} />واتساب
        </a>
        <div className="col-span-2"><StatusSelect id={lead.id} status={lead.status} name={lead.name} /></div>
      </div>
      {lead.message && <p className="rounded-md bg-canvas px-4 py-3 wrap-anywhere whitespace-pre-line text-ink md:col-span-3"><bdi>{lead.message}</bdi></p>}
    </li>
  );
}
