"use client";

import { useActionState } from "react";
import { linkTelegram, testTelegram, unlinkTelegram } from "./actions";

type Props = { state: "invalid" } | { state: "unlinked"; link: string } | { state: "linked"; name: string; failed: boolean };

const box = "rounded-md border bg-white p-4 md:p-5";
const quiet = "min-h-11 font-semibold text-muted underline underline-offset-4 hover:text-ink disabled:opacity-60";

/** Links the owner's Telegram, so that each new order also arrives there. */
export function TelegramPanel(props: Props) {
  const [linkResult, link, linking] = useActionState(linkTelegram, null);
  const [testResult, test, testing] = useActionState(testTelegram, null);
  const [, unlink, unlinking] = useActionState(unlinkTelegram, null);

  if (props.state === "invalid") {
    return (
      <section className={`${box} border-line`}>
        <h2 className="text-[1.0625rem]">إشعارات تيليغرام</h2>
        <p className="mt-1">تيليغرام لا يجيب، أو أن <code dir="ltr" className="font-semibold text-ink">TELEGRAM_BOT_TOKEN</code> غير صحيح. الطلبات تُسجَّل هنا بشكل عادي.</p>
      </section>
    );
  }

  if (props.state === "unlinked") {
    return (
      <section className={`${box} border-cobalt`}>
        <h2 className="text-[1.125rem]">توصّل بكل طلب جديد في تيليغرام</h2>
        <ol className="mt-2 list-decimal space-y-1 ps-5">
          <li>افتح تيليغرام من هذا الزر، ثم اضغط «ابدأ» (Start).</li>
          <li>ارجع إلى هنا واضغط «تأكيد الربط».</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={props.link} target="_blank" rel="noopener noreferrer" className="btn btn-primary min-h-11">افتح تيليغرام</a>
          <form action={link}><button type="submit" disabled={linking} className="btn btn-outline min-h-11 disabled:opacity-70">{linking ? "جارٍ التأكد…" : "تأكيد الربط"}</button></form>
        </div>
        <p role="alert" className="mt-2 text-[0.9375rem] font-semibold text-error empty:hidden">
          {linking ? "" : linkResult === "notFound" ? "لم نجد رسالتك بعد. اضغط «ابدأ» في تيليغرام، ثم أعد المحاولة." : linkResult === "failed" ? "تعذّر الربط الآن. حاول مرة أخرى بعد لحظات." : ""}
        </p>
      </section>
    );
  }

  return (
    <section className={`${box} ${props.failed ? "border-error" : "border-line"}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p><span className="font-semibold text-ink">إشعارات تيليغرام</span> تصل إلى <bdi className="font-semibold text-ink">{props.name}</bdi></p>
        <div className="flex gap-5">
          <form action={test}><button type="submit" disabled={testing} className={quiet}>{testing ? "جارٍ الإرسال…" : "إرسال تجربة"}</button></form>
          <form action={unlink}><button type="submit" disabled={unlinking} className={quiet}>إلغاء الربط</button></form>
        </div>
      </div>
      {props.failed && <p className="text-[0.9375rem] font-semibold text-error">آخر إشعار لم يصل. تأكد أنك لم تحظر البوت، ثم اضغط «إرسال تجربة».</p>}
      <p role="status" className="text-[0.9375rem] font-semibold text-ink empty:hidden">{testing ? "" : testResult === "sent" ? "أُرسلت الرسالة. انظر في تيليغرام." : testResult === "failed" ? "لم تُرسل الرسالة." : ""}</p>
    </section>
  );
}
