import { CHANNELS, type Channel } from "../attribution";
import type { Lead } from "../leads/schema";
import type { AnalyticsEvent } from "./events";

export type ChannelRow = {
  channel: Channel;
  label: string;
  sessions: number;
  leads: number;
  targetLeads: number;
  conversion: number; // leads / sessions
};

export type DashboardMetrics = {
  visitors: number;
  leads: number;
  targetLeads: number;
  conversion: number;
  calculationsCompleted: number;
  calculationsStarted: number;
  channels: ChannelRow[];
  topProducts: Array<{ slug: string; views: number; inLeads: number }>;
  geography: Array<{ city: string; leads: number }>;
  funnel: Array<{ step: string; value: number }>;
  byDay: Array<{ day: string; sessions: number; leads: number }>;
};

export const isTarget = (l: Lead) => l.qualification.tier === "large_project" || l.qualification.tier === "standard_b2b";

export function computeMetrics(events: AnalyticsEvent[], leads: Lead[]): DashboardMetrics {
  const sessionChannel = new Map<string, Channel>();
  for (const e of events) if (e.name === "page_view" && !sessionChannel.has(e.sessionId)) sessionChannel.set(e.sessionId, e.channel);
  const visitors = sessionChannel.size;

  const count = (n: AnalyticsEvent["name"]) => events.filter((e) => e.name === n).length;
  const targetLeads = leads.filter(isTarget).length;

  const channels: ChannelRow[] = (Object.keys(CHANNELS) as Channel[])
    .map((ch) => {
      const sessions = [...sessionChannel.values()].filter((c) => c === ch).length;
      // Leads are attributed by last touch (with first touch shown in the lead card).
      const chLeads = leads.filter((l) => (l.attribution?.lastTouch.channel ?? "direct_unknown") === ch);
      return {
        channel: ch,
        label: CHANNELS[ch],
        sessions,
        leads: chLeads.length,
        targetLeads: chLeads.filter(isTarget).length,
        conversion: sessions ? chLeads.length / sessions : 0,
      };
    })
    .filter((r) => r.sessions || r.leads)
    .sort((a, b) => b.targetLeads - a.targetLeads || b.sessions - a.sessions);

  const views = new Map<string, number>();
  for (const e of events) if (e.name === "product_view" && e.props.productSlug) views.set(e.props.productSlug, (views.get(e.props.productSlug) ?? 0) + 1);
  const inLeads = new Map<string, number>();
  for (const l of leads) for (const m of l.materials) if (m.slug) inLeads.set(m.slug, (inLeads.get(m.slug) ?? 0) + 1);
  const slugs = new Set([...views.keys(), ...inLeads.keys()]);
  const topProducts = [...slugs]
    .map((slug) => ({ slug, views: views.get(slug) ?? 0, inLeads: inLeads.get(slug) ?? 0 }))
    .sort((a, b) => b.inLeads - a.inLeads || b.views - a.views)
    .slice(0, 8);

  const geo = new Map<string, number>();
  for (const l of leads) {
    const city = l.city?.trim() || "Не указан";
    geo.set(city, (geo.get(city) ?? 0) + 1);
  }
  const geography = [...geo.entries()].map(([city, n]) => ({ city, leads: n })).sort((a, b) => b.leads - a.leads);

  const days = new Map<string, { sessions: Set<string>; leads: number }>();
  for (const e of events) {
    if (e.name !== "page_view") continue;
    const d = e.ts.slice(0, 10);
    if (!days.has(d)) days.set(d, { sessions: new Set(), leads: 0 });
    days.get(d)!.sessions.add(e.sessionId);
  }
  for (const l of leads) {
    const d = l.createdAt.slice(0, 10);
    if (!days.has(d)) days.set(d, { sessions: new Set(), leads: 0 });
    days.get(d)!.leads++;
  }
  const byDay = [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, v]) => ({ day, sessions: v.sessions.size, leads: v.leads }));

  return {
    visitors,
    leads: leads.length,
    targetLeads,
    conversion: visitors ? leads.length / visitors : 0,
    calculationsCompleted: count("calculator_completed"),
    calculationsStarted: count("calculator_started"),
    channels,
    topProducts,
    geography,
    funnel: [
      { step: "Визиты", value: visitors },
      { step: "Просмотры товаров", value: new Set(events.filter((e) => e.name === "product_view").map((e) => e.sessionId)).size },
      { step: "Расчёты", value: new Set(events.filter((e) => e.name === "calculator_completed").map((e) => e.sessionId)).size },
      { step: "Заявки", value: leads.length },
      { step: "Целевые B2B", value: targetLeads },
    ],
    byDay,
  };
}
