import { NextResponse } from "next/server";
import { checkAccessCode, clientKey, isSameOrigin, rateLimit, SESSION_COOKIE, signSession } from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!rateLimit(`login:${clientKey(req)}`, 10, 15 * 60_000)) return NextResponse.json({ error: "Слишком много попыток" }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const code = String(form?.get("code") ?? "");
  if (!checkAccessCode(code)) return NextResponse.redirect(new URL("/dashboard/login/?error=1", req.url), 303);
  const exp = Date.now() + 8 * 3600_000;
  const res = NextResponse.redirect(new URL("/dashboard/", req.url), 303);
  res.cookies.set(SESSION_COOKIE, signSession(exp), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" && req.url.startsWith("https"), path: "/", maxAge: 8 * 3600 });
  return res;
}
