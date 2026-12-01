import { cookies } from "next/headers";
import { listLeads, type DataScope } from "@/lib/server/store";
import { SESSION_COOKIE, verifySession } from "@/lib/server/security";
import { toCsv, toXlsx } from "@/lib/export";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!verifySession((await cookies()).get(SESSION_COOKIE)?.value)) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const format = url.searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
  const scope = (["all", "real", "demo"].includes(url.searchParams.get("scope") ?? "") ? url.searchParams.get("scope") : "all") as DataScope;
  const leads = await listLeads(scope);
  const stamp = new Date().toISOString().slice(0, 10);
  if (format === "xlsx")
    return new Response(Buffer.from(toXlsx(leads)), {
      headers: {
        "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "content-disposition": `attachment; filename="innoversa-leads-${stamp}.xlsx"`,
        "cache-control": "no-store",
      },
    });
  return new Response(toCsv(leads), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="innoversa-leads-${stamp}.csv"`, "cache-control": "no-store" },
  });
}
