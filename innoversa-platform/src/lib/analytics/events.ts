import { z } from "zod";
import { CHANNELS } from "../attribution";

export const EVENT_NAMES = [
  "page_view",
  "product_view",
  "catalog_search",
  "category_view",
  "calculator_started",
  "calculator_completed",
  "material_selected",
  "specification_selected",
  "consultation_requested",
  "quote_requested",
  "lead_submitted",
  "whatsapp_clicked",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/**
 * First-party analytics event. Deliberately contains NO personal data:
 * no names, phones, e-mails, IPs or free text from forms. Search queries
 * are truncated. This is what may be forwarded to GA4 / Яндекс Метрика.
 */
export const analyticsEventSchema = z.object({
  name: z.enum(EVENT_NAMES),
  sessionId: z.string().min(8).max(64),
  path: z.string().max(300),
  ts: z.string().max(40),
  channel: z.enum(Object.keys(CHANNELS) as [keyof typeof CHANNELS, ...Array<keyof typeof CHANNELS>]),
  props: z
    .object({
      productSlug: z.string().max(100).optional(),
      category: z.string().max(100).optional(),
      query: z.string().max(80).optional(),
      leadTier: z.string().max(40).optional(),
      fileCount: z.number().int().max(20).optional(),
    })
    .strict()
    .default({}),
});
export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;
