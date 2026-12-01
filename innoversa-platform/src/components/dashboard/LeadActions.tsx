"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/leads/schema";

type Props = { id: string; status: LeadStatus; notes: Array<{ at: string; text: string }>; history: Array<{ at: string; status: LeadStatus }> };
const dt = (s: string) => new Date(s).toLocaleString("ru-RU", { timeZone: "Asia/Almaty", dateStyle: "short", timeStyle: "short" });

export function LeadActions({ id, status, notes, history }: Props) {
  const router = useRouter();
  const [value, setValue] = useState<LeadStatus>(status);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function patch(body: object) {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/dashboard/leads/${encodeURIComponent(id)}/`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (res.ok) {
      setMsg("Сохранено");
      router.refresh();
    } else setMsg("Ошибка сохранения");
  }

  return (
    <section className="border border-line bg-white p-5">
      <h2 className="eyebrow mb-3">Обработка</h2>
      <label htmlFor="status" className="field-label">
        Статус
      </label>
      <div className="flex gap-2">
        <select id="status" className="field" value={value} onChange={(e) => setValue(e.target.value as LeadStatus)} data-testid="status-select">
          {Object.entries(LEAD_STATUSES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-dark shrink-0" disabled={busy || value === status} onClick={() => patch({ status: value })} data-testid="status-save">
          Сохранить
        </button>
      </div>
      <label htmlFor="note" className="field-label mt-5">
        Внутренний комментарий
      </label>
      <textarea id="note" rows={3} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      <button
        type="button"
        className="btn btn-outline btn-sm mt-2"
        disabled={busy || !note.trim()}
        onClick={async () => {
          await patch({ note });
          setNote("");
        }}
      >
        Добавить комментарий
      </button>
      {msg && (
        <p className="mt-2 text-sm" role="status">
          {msg}
        </p>
      )}
      {notes.length > 0 && (
        <ul className="mt-5 space-y-2 text-sm">
          {notes.map((n) => (
            <li key={n.at} className="bg-paper p-3">
              <p className="mono text-xs text-steel">{dt(n.at)}</p>
              <p className="mt-1 whitespace-pre-wrap">{n.text}</p>
            </li>
          ))}
        </ul>
      )}
      <h3 className="eyebrow mt-6 mb-2">История статусов</h3>
      <ol className="mono space-y-1 text-xs" data-testid="status-history">
        {history.map((h) => (
          <li key={h.at + h.status}>
            {dt(h.at)} — {LEAD_STATUSES[h.status]}
          </li>
        ))}
      </ol>
    </section>
  );
}
