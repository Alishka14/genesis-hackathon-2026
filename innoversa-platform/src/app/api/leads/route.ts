import { NextResponse } from "next/server";
import { leadSubmissionSchema } from "@/lib/leads/schema";
import { createLead } from "@/lib/server/store";
import { clientKey, isSameOrigin, rateLimit } from "@/lib/server/security";

export const dynamic = "force-dynamic";

/**
 * Lead intake. Server-side validation with the same Zod schema as the client,
 * honeypot, same-origin check and rate limiting. Never auto-rejects a valid lead.
 * Production: notify the owner (Telegram bot / e-mail) after persisting.
 */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!rateLimit(`lead:${clientKey(req)}`, 5, 10 * 60_000))
    return NextResponse.json({ error: "Слишком много заявок. Попробуйте позже или позвоните нам." }, { status: 429 });
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 100_000) return NextResponse.json({ error: "Слишком большой запрос" }, { status: 413 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  const parsed = leadSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    // Honeypot hit: pretend success, store nothing.
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return NextResponse.json({ id: "OK", tier: "insufficient" }, { status: 201 });
    return NextResponse.json({ error: "Проверьте поля формы", issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) }, { status: 422 });
  }
  const lead = await createLead(parsed.data);
  return NextResponse.json({ id: lead.id, tier: lead.qualification.tier }, { status: 201 });
}
