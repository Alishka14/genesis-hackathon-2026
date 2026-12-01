import { z } from "zod";
import { CHANNELS } from "../attribution";

export const LEAD_STATUSES = {
  new: "Новая",
  clarification: "Требуется уточнение",
  contacted: "Связались с клиентом",
  quote_preparing: "Подготовка КП",
  quote_sent: "КП отправлено",
  negotiation: "Переговоры",
  contract: "Договор заключён",
  delivered: "Поставка завершена",
  rejected: "Отказ",
} as const;
export type LeadStatus = keyof typeof LEAD_STATUSES;

export const LEAD_ORIGINS = {
  quote_form: "Форма запроса КП",
  calculator: "Калькулятор расхода",
  navigator: "Подбор материалов",
  product_page: "Страница товара",
  specification: "Загрузка спецификации",
  consultation: "Запрос консультации",
} as const;

export const OBJECT_TYPES = {
  "zhilye-kompleksy": "Жилой комплекс",
  "skladskie-kompleksy": "Складской комплекс",
  "promyshlennye-predpriyatiya": "Промышленное предприятие",
  "kommercheskie-zdaniya": "Коммерческое здание",
  metallokonstrukcii: "Металлоконструкции",
  "infrastrukturnye-obekty": "Инфраструктурный объект",
  other: "Другой объект",
} as const;

const phoneRe = /^\+?[0-9 ()-]{10,20}$/;
const trimmed = (max: number) => z.string().trim().max(max);

export const calculationSnapshotSchema = z.object({
  productSlug: z.string().max(100).nullable(),
  productName: trimmed(200),
  areaM2: z.number().positive(),
  layers: z.number().int().positive().nullable(),
  thicknessMm: z.number().positive().nullable(),
  rate: z.number().positive(),
  rateUnit: z.enum(["kg", "l"]),
  basis: z.enum(["per_layer", "per_thickness", "system_total"]),
  reservePercent: z.number().min(0).max(50),
  theoretical: z.number().nonnegative(),
  withReserve: z.number().nonnegative(),
  packages: z.number().int().nonnegative().nullable(),
  packageLabel: trimmed(100).nullable(),
  surface: trimmed(60).nullable(),
  manualRate: z.boolean(),
});
export type CalculationSnapshot = z.infer<typeof calculationSnapshotSchema>;

const touchSchema = z.object({
  channel: z.enum(Object.keys(CHANNELS) as [keyof typeof CHANNELS, ...Array<keyof typeof CHANNELS>]),
  source: trimmed(200).nullable(),
  medium: trimmed(200).nullable(),
  campaign: trimmed(200).nullable(),
  content: trimmed(200).nullable(),
  term: trimmed(200).nullable(),
  referrerHost: trimmed(200).nullable(),
  landingPage: trimmed(300),
  gclid: trimmed(200).nullable(),
  yclid: trimmed(200).nullable(),
  timestamp: z.string().max(40),
});

/** What the public form sends. Only name, phone and consent are required at first contact. */
export const leadSubmissionSchema = z.object({
  contactName: z.string().trim().min(2, "Укажите имя").max(100),
  phone: z.string().trim().regex(phoneRe, "Укажите телефон в формате +7 7XX XXX XX XX"),
  company: trimmed(150).optional().default(""),
  email: z.union([z.literal(""), z.string().trim().email("Некорректный e-mail").max(150)]).optional().default(""),
  city: trimmed(80).optional().default(""),
  objectType: z.enum(Object.keys(OBJECT_TYPES) as [keyof typeof OBJECT_TYPES, ...Array<keyof typeof OBJECT_TYPES>]).optional(),
  projectName: trimmed(150).optional().default(""),
  materials: z.array(z.object({ slug: z.string().max(100).nullable(), name: trimmed(200), quantity: trimmed(60).optional().default("") })).max(50).default([]),
  areaM2: z.number().positive().max(10_000_000).optional(),
  quantityNote: trimmed(200).optional().default(""),
  deliveryDate: trimmed(40).optional().default(""),
  comment: trimmed(2000).optional().default(""),
  requestType: z.enum(["quote", "consultation", "calculation", "specification"]).default("quote"),
  origin: z.enum(Object.keys(LEAD_ORIGINS) as [keyof typeof LEAD_ORIGINS, ...Array<keyof typeof LEAD_ORIGINS>]).default("quote_form"),
  calculations: z.array(calculationSnapshotSchema).max(20).default([]),
  files: z.array(z.object({ name: trimmed(200), size: z.number().int().nonnegative(), type: trimmed(120) })).max(10).default([]),
  attribution: z
    .object({ sessionId: trimmed(64), firstTouch: touchSchema, lastTouch: touchSchema, landingPage: trimmed(300) })
    .nullable()
    .default(null),
  consent: z.literal(true, { error: "Необходимо согласие на обработку данных" }),
  // Honeypot: real users never fill this hidden field.
  website: z.string().max(0, "spam").optional().default(""),
});
export type LeadSubmission = z.input<typeof leadSubmissionSchema>;
export type LeadSubmissionParsed = z.output<typeof leadSubmissionSchema>;

export type QualificationTier = "large_project" | "standard_b2b" | "consultation" | "insufficient";

export const QUALIFICATION_LABELS: Record<QualificationTier, string> = {
  large_project: "Крупная проектная заявка",
  standard_b2b: "Стандартная B2B-заявка",
  consultation: "Запрос консультации",
  insufficient: "Недостаточно информации",
};

export type Lead = Omit<LeadSubmissionParsed, "consent" | "website"> & {
  id: string;
  createdAt: string;
  status: LeadStatus;
  qualification: { tier: QualificationTier; score: number; reasons: string[] };
  internalNotes: Array<{ at: string; text: string }>;
  statusHistory: Array<{ at: string; status: LeadStatus }>;
  isDemo: boolean;
  consentAt: string;
};
