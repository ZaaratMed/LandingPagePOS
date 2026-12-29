"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const messages: Record<NonNullable<LoginState>["error"], string> = {
  wrong: "كلمة السر غير صحيحة.",
  tooMany: "محاولات كثيرة. انتظر 15 دقيقة، ثم حاول من جديد.",
  unavailable: "تعذّر الدخول الآن. حاول مرة أخرى بعد لحظات.",
};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6">
      <label htmlFor="password" className="mb-1.5 block font-semibold text-ink">كلمة السر</label>
      <input id="password" name="password" type="password" dir="ltr" required autoComplete="current-password" maxLength={200}
        aria-invalid={Boolean(state)} aria-describedby="login-error" className="field" />
      <p id="login-error" role="alert" className="mt-1.5 text-[0.9375rem] font-semibold text-error">{state && !pending ? messages[state.error] : ""}</p>
      <button type="submit" disabled={pending} className="btn btn-primary mt-4 w-full disabled:opacity-70">{pending ? "جارٍ الدخول…" : "دخول"}</button>
    </form>
  );
}
