/**
 * DEMO DATA GENERATOR — every record produced here is synthetic test data,
 * flagged `isDemo: true` and labelled «ТЕСТОВЫЕ ДАННЫЕ» in the UI.
 * Names, companies and phones are obviously fictitious placeholders.
 * Nothing here represents real clients, traffic or results of INNOVERSA GROUP.
 */
import type { AnalyticsEvent } from "../analytics/events";
import type { Channel, TouchPoint } from "../attribution";
import { qualifyLead } from "../leads/qualification";
import { leadSubmissionSchema, type Lead, type LeadStatus } from "../leads/schema";

function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CHANNEL_WEIGHTS: Array<[Channel, number]> = [
  ["google_organic", 30],
  ["direct_unknown", 22],
  ["yandex", 14],
  ["google_ads", 12],
  ["instagram", 8],
  ["whatsapp", 5],
  ["chatgpt", 4],
  ["referral", 3],
  ["bing", 1],
  ["perplexity", 1],
];
const PRODUCTS = [
  "politaks-99ep-2",
  "politaks-99ak-1",
  "protherma-o",
  "politaks-33ep-2sv",
  "politaks-66pu-2sv",
  "politaks-44ep-2zn",
  "politaks-22ep-2s",
  "politaks-88ep-2g",
  "politaks-11ak-1-75",
  "politaks-55pu-1s",
];
const CITIES = ["Астана", "Астана", "Астана", "Алматы", "Алматы", "Караганда", "Шымкент", "Актобе", "Павлодар", ""];
const OBJECTS = ["skladskie-kompleksy", "zhilye-kompleksy", "promyshlennye-predpriyatiya", "metallokonstrukcii", "kommercheskie-zdaniya", undefined] as const;
const STATUSES: LeadStatus[] = ["new", "new", "clarification", "contacted", "quote_preparing", "quote_sent", "negotiation", "contract", "delivered", "rejected"];

function pickWeighted<T>(r: () => number, items: Array<[T, number]>): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let x = r() * total;
  for (const [v, w] of items) if ((x -= w) < 0) return v;
  return items[0][0];
}

function touch(ch: Channel, ts: string, landing: string): TouchPoint {
  const map: Partial<Record<Channel, Partial<TouchPoint>>> = {
    google_ads: { source: "google", medium: "cpc", campaign: "demo-ognezaschita-astana", gclid: "DEMO-GCLID" },
    google_organic: { source: "google.com", referrerHost: "google.com" },
    yandex: { source: "yandex.kz", referrerHost: "yandex.kz" },
    instagram: { source: "instagram", medium: "social", campaign: "demo-reels" },
    whatsapp: { source: "whatsapp", medium: "messenger" },
    chatgpt: { source: "chatgpt.com" },
    perplexity: { source: "perplexity.ai", referrerHost: "perplexity.ai" },
    bing: { source: "bing.com", referrerHost: "bing.com" },
    referral: { source: "demo-partner.kz", referrerHost: "demo-partner.kz" },
  };
  return {
    channel: ch,
    source: null,
    medium: null,
    campaign: null,
    content: null,
    term: null,
    referrerHost: null,
    gclid: null,
    yclid: null,
    landingPage: landing,
    timestamp: ts,
    ...map[ch],
  };
}

export function generateDemoData(now = new Date("2026-12-01T09:00:00Z")) {
  const r = prng(20261201);
  const events: AnalyticsEvent[] = [];
  const leads: Lead[] = [];
  const DAYS = 30;
  let leadNo = 0;

  for (let d = DAYS; d >= 1; d--) {
    const sessionsToday = 25 + Math.floor(r() * 30);
    for (let i = 0; i < sessionsToday; i++) {
      const ts = new Date(now.getTime() - d * 86400000 + Math.floor(r() * 86400000)).toISOString();
      const sessionId = `demo-${d}-${i}-${Math.floor(r() * 1e6)}`;
      const ch = pickWeighted(r, CHANNEL_WEIGHTS);
      const product = PRODUCTS[Math.floor(r() * PRODUCTS.length)];
      const landing = r() < 0.5 ? `/ru/products/${product}/` : r() < 0.5 ? "/ru/" : "/ru/catalog/ognezaschitnye-pokrytiya/";
      const ev = (name: AnalyticsEvent["name"], props: AnalyticsEvent["props"] = {}) =>
        events.push({ name, sessionId, path: landing, ts, channel: ch, props });
      ev("page_view");
      // Paid/social channels in the demo produce more visits than calculations;
      // organic / AI / direct produce deeper sessions — illustrative only.
      const depth = { google_organic: 0.55, chatgpt: 0.7, perplexity: 0.7, direct_unknown: 0.5, yandex: 0.45, google_ads: 0.35, instagram: 0.2, whatsapp: 0.6, referral: 0.4, bing: 0.4 }[ch as string] ?? 0.4;
      if (r() < 0.7) ev("product_view", { productSlug: product });
      if (r() < depth * 0.5) {
        ev("calculator_started", { productSlug: product });
        if (r() < 0.7) ev("calculator_completed", { productSlug: product });
      }
      if (r() < 0.08) ev("whatsapp_clicked");
      if (r() < depth * 0.06) {
        leadNo++;
        const hasCompany = r() < 0.75;
        const area = r() < 0.6 ? Math.round(200 + r() * 6000) : undefined;
        const withCalc = area && r() < 0.6;
        const sub = leadSubmissionSchema.parse({
          contactName: `Тестовый клиент ${String(leadNo).padStart(2, "0")}`,
          phone: `+7 700 000 ${String(10 + (leadNo % 90)).padStart(2, "0")} ${String(10 + ((leadNo * 7) % 90)).padStart(2, "0")}`,
          company: hasCompany ? `ТОО «Демо-Строй ${leadNo}» (тест)` : "",
          email: hasCompany && r() < 0.5 ? `demo${leadNo}@example.com` : "",
          city: CITIES[Math.floor(r() * CITIES.length)],
          objectType: OBJECTS[Math.floor(r() * OBJECTS.length)],
          projectName: hasCompany && r() < 0.5 ? `Демо-объект №${leadNo}` : "",
          materials: r() < 0.7 ? [{ slug: product, name: product, quantity: "" }] : [],
          areaM2: area,
          deliveryDate: r() < 0.5 ? "2027-02" : "",
          comment: "ТЕСТОВАЯ ЗАЯВКА. Сгенерирована для демонстрации панели.",
          requestType: r() < 0.2 ? "consultation" : "quote",
          origin: withCalc ? "calculator" : r() < 0.3 ? "product_page" : "quote_form",
          calculations: withCalc
            ? [
                {
                  productSlug: product,
                  productName: product,
                  areaM2: area,
                  layers: 2,
                  thicknessMm: null,
                  rate: 0.35,
                  rateUnit: "kg",
                  basis: "per_layer",
                  reservePercent: 10,
                  theoretical: area * 0.7,
                  withReserve: area * 0.77,
                  packages: Math.ceil((area * 0.77) / 25),
                  packageLabel: "25 кг",
                  surface: "metal",
                  manualRate: false,
                },
              ]
            : [],
          files: r() < 0.25 ? [{ name: "demo-specification.xlsx", size: 48213, type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }] : [],
          attribution: { sessionId, firstTouch: touch(ch, ts, landing), lastTouch: touch(ch, ts, landing), landingPage: landing },
          consent: true,
        });
        const { consent: _c, website: _w, ...rest } = sub;
        void _c;
        void _w;
        const status = d > 10 ? STATUSES[Math.floor(r() * STATUSES.length)] : d > 3 ? STATUSES[Math.floor(r() * 5)] : "new";
        leads.push({
          ...rest,
          id: `DEMO-${String(leadNo).padStart(4, "0")}`,
          createdAt: ts,
          status,
          qualification: qualifyLead(sub),
          internalNotes: [],
          statusHistory: [{ at: ts, status }],
          isDemo: true,
          consentAt: ts,
        });
        ev("lead_submitted", { leadTier: leads[leads.length - 1].qualification.tier });
      }
    }
  }
  return { events, leads };
}
