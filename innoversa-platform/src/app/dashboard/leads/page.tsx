import type { Metadata } from "next";
import { DashShell, ScopeSwitch } from "@/components/dashboard/Shell";
import { LeadsTable } from "@/components/dashboard/LeadsTable";
import { requireOwner } from "@/lib/server/auth";
import { listLeads, type DataScope } from "@/lib/server/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заявки" };

export default async function Leads({ searchParams }: { searchParams: Promise<{ scope?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const scope = (["real", "demo"].includes(sp.scope ?? "") ? sp.scope : "all") as DataScope;
  const leads = await listLeads(scope);
  return (
    <DashShell active="leads" scope={scope}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Заявки</h1>
          <p className="mt-1 text-sm text-steel">Все заявки видны владельцу — квалификация лишь подсказка, автоматического отклонения нет.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ScopeSwitch scope={scope} base="/dashboard/leads/" />
          <a className="btn btn-outline btn-sm" href={`/api/dashboard/export/?format=csv&scope=${scope}`}>Экспорт CSV</a>
          <a className="btn btn-outline btn-sm" href={`/api/dashboard/export/?format=xlsx&scope=${scope}`}>Экспорт XLSX</a>
        </div>
      </div>
      <LeadsTable leads={leads} />
    </DashShell>
  );
}
