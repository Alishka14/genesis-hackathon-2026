import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { LEAD_STATUSES } from "@/lib/leads/schema";
import { updateLead } from "@/lib/server/store";
import { isSameOrigin, SESSION_COOKIE, verifySession } from "@/lib/server/security";

export const dynamic = "force-dynamic";
const patchSchema = z.object({
  status: z.enum(Object.keys(LEAD_STATUSES) as [keyof typeof LEAD_STATUSES, ...Array<keyof typeof LEAD_STATUSES>]).optional(),
  note: z.string().trim().min(1).max(2000).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!verifySession((await cookies()).get(SESSION_COOKIE)?.value)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 422 });
  const lead = await updateLead(id, parsed.data);
  if (!lead) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(lead);
}
