import { NextResponse, type NextRequest } from "next/server";

/**
 * Arabic lives at "/", French at "/fr". Someone who chose French earlier and comes back
 * to "/" is sent to "/fr", with campaign parameters kept. Everyone else gets Arabic.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.get("lang")?.value !== "fr") return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/fr";
  return NextResponse.redirect(url, 307);
}

export const config = { matcher: "/" };
