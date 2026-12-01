"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CHANNELS } from "@/lib/attribution";
import { LEAD_STATUSES, OBJECT_TYPES, QUALIFICATION_LABELS, type Lead } from "@/lib/leads/schema";

const dt = (s: string) => new Date(s).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", dateStyle: "short", timeStyle: "short" });

export function LeadsTable({ leads }: { leads: Lead[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [tier, setTier] = useState("");
  const [channel, setChannel] = useState("");
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (!status || l.status === status) &&
        (!tier || l.qualification.tier === tier) &&
        (!channel || (l.attribution?.lastTouch.channel ?? "direct_unknown") === channel) &&
        (!t || [l.id, l.contactName, l.company, l.phone, l.city, l.projectName, ...l.materials.map((m) => m.name)].join(" ").toLowerCase().includes(t)),
    );
  }, [leads, q, status, tier, channel]);
  const sel = (id: string, label: string, value: string, set: (v: string) => void, opts: Record<string, string>) => (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select id={id} className="field" value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Все</option>
        {Object.entries(opts).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </div>
  );
  return (
    <>
      <div className="mt-6 grid gap-4 border border-line bg-white p-4 md:grid-cols-4">
        <div>
          <label htmlFor="lq" className="field-label">
            Поиск
          </label>
          <input id="lq" className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ID, компания, телефон, материал" />
        </div>
        {sel("ls", "Статус", status, setStatus, LEAD_STATUSES)}
        {sel("lt", "Квалификация", tier, setTier, QUALIFICATION_LABELS)}
        {sel("lc", "Канал (last touch)", channel, setChannel, CHANNELS)}
      </div>
      <p className="mono mt-4 text-sm text-steel">Показано: {rows.length}</p>
      <div className="mt-2 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[980px] text-sm" data-testid="leads-table">
          <thead className="bg-graphite text-left text-paper">
            <tr>
              {["ID", "Дата", "Заказчик", "Объект", "Квалификация", "Канал", "Статус"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id} className="border-t border-line align-top hover:bg-paper">
                <td className="mono px-4 py-3">
                  <Link className="link" href={`/dashboard/leads/${l.id}/`}>
                    {l.id}
                  </Link>
                  {l.isDemo ? <span className="ml-2 bg-accent px-1 text-[10px]">ТЕСТ</span> : <span className="ml-2 bg-graphite px-1 text-[10px] text-paper">ЛОКАЛ.</span>}
                </td>
                <td className="mono px-4 py-3 whitespace-nowrap">{dt(l.createdAt)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{l.company || "—"}</p>
                  <p className="text-steel">
                    {l.contactName} · {l.city || "город не указан"}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {l.objectType ? OBJECT_TYPES[l.objectType] : "—"}
                  {l.areaM2 ? <span className="mono block text-steel">{l.areaM2} м²</span> : null}
                </td>
                <td className="px-4 py-3">{QUALIFICATION_LABELS[l.qualification.tier]}</td>
                <td className="px-4 py-3">{CHANNELS[l.attribution?.lastTouch.channel ?? "direct_unknown"]}</td>
                <td className="px-4 py-3">{LEAD_STATUSES[l.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
