import { cookies } from "next/headers";
import { isSession, readAdminPassword } from "./admin-session.ts";

export const SESSION_COOKIE = "posmarko-admin";

/** Every page and every action of the dashboard asks this first, on the server. */
export async function isSignedIn(): Promise<boolean> {
  const password = readAdminPassword();
  return password !== null && isSession((await cookies()).get(SESSION_COOKIE)?.value, password);
}
