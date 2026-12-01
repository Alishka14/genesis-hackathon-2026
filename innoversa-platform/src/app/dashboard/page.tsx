import Link from "next/link";
import type { Metadata } from "next";
import { DashShell, ScopeSwitch } from "@/components/dashboard/Shell";
import { HBar, TrendLine } from "@/components/dashboard/Charts";
import { requireOwner } from "@/lib/server/auth";
import { listEvents, listLeads, type DataScope } from "@/lib/server/store";
import { computeMetrics } from "@/lib/analytics/metrics";
import { catalog } from "@/lib/catalog/repository";
import { LEAD_STATUSES, QUALIFICATION_LABELS } from "@/lib/leads/schema";
import { CHANNELS } from "@/lib/attribution";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Обзор" };

const pct = (n: number) => `${(n * 100).toLocaleString("ru-RU", { maximumFractionDigits: 1 })}%`;

export default async function Overview({ searchParams }: { searchParams: Promise<{ scope?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const scope = (["real", "demo"].includes(sp.scope ?? "") ? sp.scope : "all") as DataScope;
  const [events, leads] = await Promise.all([listEvents(scope), listLeads(scope)]);
  const m = computeMetrics(events, leads);
  const stat = (label: string, value: string, note?: string) => (
    <div className="border border-line bg-white p-5">
      <p className="text-sm text-steel">{label}</p>
      <p className="mono mt-2 text-3xl font-medium">{value}</p>
      {note && <p className="mt-1 text-xs text-steel">{note}</p>}
    </div>
  );
  return (
    <DashShell active="overview" scope={scope}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Обзор за 30 дней</h1>
          <p className="mt-1 text-sm text-steel">Какие каналы приносят целевые проектные заявки, а какие — только посещения.</p>
        </div>
        <ScopeSwitch scope={scope} base="/dashboard/" />
      </div>

      <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-6" aria-label="Ключевые показатели">
        {stat("Посетители", m.visitors.toLocaleString("ru-RU"), "уникальные сессии")}
        {stat("Заявки", String(m.leads))}
        {stat("Целевые B2B", String(m.targetLeads), "крупные + стандартные")}
        {stat("Конверсия", pct(m.conversion), "заявки / посетители")}
        {stat("Расчёты", String(m.calculationsCompleted), `начато ${m.calculationsStarted}`)}
        {stat("Доля целевых", m.leads ? pct(m.targetLeads / m.leads) : "—")}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-white p-5">
          <h2 className="font-semibold">Посетители по каналам</h2>
          <p className="mb-4 text-xs text-steel">Сессии по первому источнику визита</p>
          <HBar data={m.channels.map((c) => ({ label: c.label, value: c.sessions }))} dataKey="value" label="Сессии" />
        </div>
        <div className="border border-line bg-white p-5">
          <h2 className="font-semibold">Целевые B2B-заявки по каналам</h2>
          <p className="mb-4 text-xs text-steel">Last-touch атрибуция; first-touch — в карточке заявки</p>
          <HBar data={m.channels.map((c) => ({ label: c.label, value: c.targetLeads }))} dataKey="value" color="#B93D0A" label="Целевые заявки" />
        </div>
      </section>

      <section className="mt-6 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <caption className="px-5 pt-5 text-left font-semibold">Каналы: посещения vs заявки (табличный вид)</caption>
          <thead className="text-left text-steel">
            <tr className="border-b border-line">
              {["Канал", "Сессии", "Заявки", "Целевые B2B", "Конверсия в заявку", "Доля целевых"].map((h) => (
                <th key={h} scope="col" className="px-5 py-3 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="mono">
            {m.channels.map((c) => (
              <tr key={c.channel} className="border-b border-line last:border-0">
                <th scope="row" className="px-5 py-2 text-left font-sans font-medium">{c.label}</th>
                <td className="px-5 py-2">{c.sessions}</td>
                <td className="px-5 py-2">{c.leads}</td>
                <td className="px-5 py-2">{c.targetLeads}</td>
                <td className="px-5 py-2">{c.sessions ? pct(c.conversion) : "—"}</td>
                <td className="px-5 py-2">{c.leads ? pct(c.targetLeads / c.leads) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-5 pb-4 text-xs text-steel">Если платформа не передала источник, визит учитывается как «{CHANNELS.direct_unknown}». Полные поисковые запросы пользователей не доступны.</p>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="border border-line bg-white p-5 lg:col-span-2">
          <h2 className="font-semibold">Посетители по дням</h2>
          <TrendLine data={m.byDay} dataKey="sessions" label="Сессии" />
          <h2 className="mt-6 font-semibold">Заявки по дням</h2>
          <TrendLine data={m.byDay} dataKey="leads" label="Заявки" color="#B93D0A" />
        </div>
        <div className="border border-line bg-white p-5">
          <h2 className="mb-4 font-semibold">Воронка</h2>
          <HBar data={m.funnel.map((f) => ({ label: f.step, value: f.value }))} dataKey="value" label="Сессии / заявки" />
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="border border-line bg-white p-5">
          <h2 className="mb-4 font-semibold">Востребованные товары</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-steel"><tr><th className="py-2 font-normal">Товар</th><th className="py-2 text-right font-normal">Просмотры</th><th className="py-2 text-right font-normal">В заявках</th></tr></thead>
            <tbody>
              {m.topProducts.map((p) => (
                <tr key={p.slug} className="border-t border-line">
                  <td className="py-2">{catalog.product(p.slug)?.code ?? catalog.product(p.slug)?.name ?? p.slug}</td>
                  <td className="mono py-2 text-right">{p.views}</td>
                  <td className="mono py-2 text-right">{p.inLeads}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border border-line bg-white p-5">
          <h2 className="font-semibold">География заявок</h2>
          <p className="mb-4 text-xs text-steel">По городу, указанному клиентом в заявке</p>
          <HBar data={m.geography.map((g) => ({ label: g.city, value: g.leads }))} dataKey="value" label="Заявки по городам" />
        </div>
      </section>

      <section className="mt-6 border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Последние заявки</h2>
          <Link href="/dashboard/leads/" className="link text-sm">Все заявки →</Link>
        </div>
        <ul className="mt-4 divide-y divide-line text-sm">
          {leads.slice(0, 6).map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <Link className="link font-medium" href={`/dashboard/leads/${l.id}/`}>{l.id} · {l.company || l.contactName}</Link>
              <span className="text-steel">{QUALIFICATION_LABELS[l.qualification.tier]} · {LEAD_STATUSES[l.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </DashShell>
  );
}
