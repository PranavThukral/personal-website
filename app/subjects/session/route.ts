import { NextResponse } from "next/server";
import { cookieName, equal, key, lifetime, session } from "../access";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (
    !origin ||
    !host ||
    !URL.canParse(origin) ||
    new URL(origin).origin !== origin ||
    new URL(origin).host !== host ||
    (!origin.startsWith("https://") &&
      !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) ||
    !request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded") ||
    Number(request.headers.get("content-length") ?? Infinity) > 512
  )
    return new Response(null, { status: 403 });
  const form = new URLSearchParams(await request.text());
  const logout = form.has("logout");
  const response = NextResponse.redirect(new URL("/subjects", origin), 303);
  try {
    const secret = await key();
    if (!logout && !equal(secret, form.get("key") ?? ""))
      return NextResponse.redirect(new URL("/subjects?invalid=1", origin), 303);
    response.cookies.set(
      cookieName,
      logout ? "" : session(secret, String(Date.now() + lifetime * 1000)),
      {
        httpOnly: true,
        sameSite: "strict",
        secure: origin.startsWith("https:"),
        path: "/subjects",
        maxAge: logout ? 0 : lifetime,
      },
    );
    return response;
  } catch {
    return new Response(null, { status: 503 });
  }
}
