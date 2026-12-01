import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DashShell } from "@/components/dashboard/Shell";
import { LeadActions } from "@/components/dashboard/LeadActions";
import { Badge, SpecTable } from "@/components/ui/primitives";
import { requireOwner } from "@/lib/server/auth";
import { getLead } from "@/lib/server/store";
import { CHANNELS, type TouchPoint } from "@/lib/attribution";
import { LEAD_ORIGINS, LEAD_STATUSES, OBJECT_TYPES, QUALIFICATION_LABELS } from "@/lib/leads/schema";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Карточка заявки" };
const dt = (s: string) => new Date(s).toLocaleString("ru-RU", { timeZone: "Asia/Almaty" });

function Touch({ t, title }: { t: TouchPoint | undefined; title: string }) {
  if (!t) return <p className="text-sm text-steel">{title}: нет данных (Direct / Unknown)</p>;
  return (
    <SpecTable caption={title} rows={[
      { label: "Канал", value: CHANNELS[t.channel] },
      { label: "utm_source / medium", value: <span className="mono">{t.source ?? "—"} / {t.medium ?? "—"}</span> },
      { label: "utm_campaign", value: <span className="mono">{t.campaign ?? "—"}</span> },
      { label: "utm_content / term", value: <span className="mono">{t.content ?? "—"} / {t.term ?? "—"}</span> },
      { label: "Referrer", value: <span className="mono">{t.referrerHost ?? "—"}</span> },
      { label: "Click ID", value: <span className="mono">{t.gclid ? `gclid ${t.gclid}` : t.yclid ? `yclid ${t.yclid}` : "—"}</span> },
      { label: "Страница входа", value: <span className="mono">{t.landingPage}</span> },
      { label: "Время", value: dt(t.timestamp) },
    ]} />
  );
}

export default async function LeadCard({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  const l = await getLead(decodeURIComponent(id));
  if (!l) notFound();
  return (
    <DashShell active="leads">
      <Link href="/dashboard/leads/" className="link text-sm">← Все заявки</Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="mono text-3xl font-medium">{l.id}</h1>
        {l.isDemo ? <Badge tone="accent">Тестовая</Badge> : <Badge tone="dark">Локальная (демо-сайт)</Badge>}
        <Badge>{QUALIFICATION_LABELS[l.qualification.tier]} · {l.qualification.score} б.</Badge>
        <Badge tone="ok">{LEAD_STATUSES[l.status]}</Badge>
      </div>
      <p className="mt-2 text-sm text-steel">{dt(l.createdAt)} · Источник формирования: {LEAD_ORIGINS[l.origin]}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="border border-line bg-white p-5">
            <SpecTable caption="Заказчик и контакты" rows={[
              { label: "Контактное лицо", value: l.contactName },
              { label: "Компания", value: l.company || "—" },
              { label: "Телефон", value: <a className="mono link" href={`tel:${l.phone.replace(/[^+\d]/g, "")}`}>{l.phone}</a> },
              { label: "E-mail", value: l.email || "—" },
              { label: "Город", value: l.city || "—" },
            ]} />
          </section>
          <section className="border border-line bg-white p-5">
            <SpecTable caption="Объект" rows={[
              { label: "Тип объекта", value: l.objectType ? OBJECT_TYPES[l.objectType] : "—" },
              { label: "Проект", value: l.projectName || "—" },
              { label: "Площадь", value: l.areaM2 ? `${l.areaM2} м²` : "—" },
              { label: "Срок поставки", value: l.deliveryDate || "—" },
              { label: "Тип обращения", value: l.requestType },
              { label: "Комментарий", value: l.comment || "—" },
            ]} />
          </section>
          <section className="border border-line bg-white p-5">
            <h2 className="eyebrow mb-3">Выбранная продукция</h2>
            {l.materials.length ? (
              <ul className="divide-y divide-line text-sm">{l.materials.map((m, i) => <li key={i} className="flex justify-between gap-3 py-2"><span>{m.name}</span><span className="mono">{m.quantity || "—"}</span></li>)}</ul>
            ) : <p className="text-sm text-steel">Не указана</p>}
            <h2 className="eyebrow mt-6 mb-3">Расчёты калькулятора</h2>
            {l.calculations.length ? (
              <ul className="space-y-2 text-sm" data-testid="lead-calculations">
                {l.calculations.map((c, i) => (
                  <li key={i} className="bg-paper p-3">
                    <p className="font-medium">{c.productName}</p>
                    <p className="mono mt-1 text-xs">
                      {c.areaM2} м² × {c.rate} {c.rateUnit}/м² ({c.basis}){c.layers ? ` × ${c.layers} сл.` : ""}{c.thicknessMm ? ` · ${c.thicknessMm} мм` : ""} · запас {c.reservePercent}% → теор. {c.theoretical} / с запасом {c.withReserve} {c.rateUnit}
                      {c.packages ? ` · ${c.packages} уп. (${c.packageLabel})` : ""}{c.surface ? ` · ${c.surface}` : ""}{c.manualRate ? " · норма вручную" : ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-steel">Нет</p>}
            <h2 className="eyebrow mt-6 mb-3">Спецификация</h2>
            {l.files.length ? <ul className="text-sm">{l.files.map((f) => <li key={f.name} className="mono">{f.name} · {(f.size / 1024).toFixed(0)} КБ</li>)}</ul> : <p className="text-sm text-steel">Не приложена</p>}
            <p className="mt-2 text-xs text-steel">Демо: файлы не загружаются, сохраняются только метаданные.</p>
          </section>
          <section className="grid gap-6 border border-line bg-white p-5 md:grid-cols-2">
            <Touch t={l.attribution?.firstTouch} title="First touch" />
            <Touch t={l.attribution?.lastTouch} title="Last touch" />
            <p className="mono text-xs text-steel md:col-span-2">Session ID: {l.attribution?.sessionId ?? "—"} · Первая страница сессии: {l.attribution?.landingPage ?? "—"}</p>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="border border-line bg-white p-5">
            <h2 className="eyebrow mb-3">Квалификация</h2>
            <p className="font-semibold">{QUALIFICATION_LABELS[l.qualification.tier]}</p>
            <ul className="mono mt-3 space-y-1 text-xs">{l.qualification.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          </section>
          <LeadActions id={l.id} status={l.status} notes={l.internalNotes} history={l.statusHistory} />
        </aside>
      </div>
    </DashShell>
  );
}
