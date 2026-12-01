import { NextResponse } from "next/server";
import { z } from "zod";
import { analyticsEventSchema } from "@/lib/analytics/events";
import { appendEvents } from "@/lib/server/store";
import { clientKey, isSameOrigin, rateLimit } from "@/lib/server/security";

export const dynamic = "force-dynamic";
const batchSchema = z.object({ events: z.array(analyticsEventSchema).min(1).max(20) });

/** First-party, PII-free event collection. IP addresses are used only for rate limiting and never stored. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return new NextResponse(null, { status: 403 });
  if (!rateLimit(`ev:${clientKey(req)}`, 120, 60_000)) return new NextResponse(null, { status: 429 });
  let body: unknown;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = batchSchema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 422 });
  await appendEvents(parsed.data.events.map((e) => ({ ...e, ts: new Date().toISOString() })));
  return new NextResponse(null, { status: 204 });
}
