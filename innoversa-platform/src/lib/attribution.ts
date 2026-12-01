/**
 * Lead Attribution System — pure classification logic (unit-tested) plus a
 * thin browser capture layer. No personal data is stored here; only
 * campaign parameters, referrer host and landing path.
 *
 * Rule: never invent a source. If the browser/platform passes no signal,
 * the channel is "direct_unknown".
 */

export const CHANNELS = {
  google_ads: "Google Ads",
  google_organic: "Google Organic",
  yandex: "Яндекс",
  bing: "Bing",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  chatgpt: "ChatGPT",
  gemini: "Gemini",
  perplexity: "Perplexity",
  copilot: "Copilot",
  email: "E-mail",
  paid_other: "Другая реклама",
  referral: "Реферальные переходы",
  direct_unknown: "Direct / Unknown",
} as const;
export type Channel = keyof typeof CHANNELS;

export type TouchPoint = {
  channel: Channel;
  source: string | null; // utm_source or referrer host
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
  referrerHost: string | null;
  landingPage: string;
  gclid: string | null;
  yclid: string | null;
  timestamp: string;
};

export type AttributionInput = {
  url: string; // full landing URL
  referrer: string | null | undefined;
  ownHost?: string;
  now?: Date;
};

const AI_REFERRERS: Array<[RegExp, Channel]> = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$/, "chatgpt"],
  [/(^|\.)gemini\.google\.com$|(^|\.)bard\.google\.com$/, "gemini"],
  [/(^|\.)perplexity\.ai$/, "perplexity"],
  [/(^|\.)copilot\.microsoft\.com$/, "copilot"],
];

const UTM_SOURCE_MAP: Array<[RegExp, Channel]> = [
  [/^chatgpt(\.com)?$|^openai$/, "chatgpt"],
  [/^gemini$/, "gemini"],
  [/^perplexity(\.ai)?$/, "perplexity"],
  [/^copilot$/, "copilot"],
  [/^(ig|instagram)$/, "instagram"],
  [/^(wa|whatsapp)$/, "whatsapp"],
  [/^yandex/, "yandex"],
  [/^bing$/, "bing"],
  [/^google$/, "google_organic"],
];

const PAID_MEDIUMS = /^(cpc|ppc|paid|paidsearch|paid_search|cpm|display|banner)$/;

function hostOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

const clean = (v: string | null) => (v ? v.trim().slice(0, 200) || null : null);

export function classifyTouch({ url, referrer, ownHost, now = new Date() }: AttributionInput): TouchPoint {
  const u = new URL(url);
  const p = u.searchParams;
  const utm = {
    source: clean(p.get("utm_source"))?.toLowerCase() ?? null,
    medium: clean(p.get("utm_medium"))?.toLowerCase() ?? null,
    campaign: clean(p.get("utm_campaign")),
    content: clean(p.get("utm_content")),
    term: clean(p.get("utm_term")),
  };
  const gclid = clean(p.get("gclid"));
  const yclid = clean(p.get("yclid"));
  let refHost = hostOf(referrer);
  if (refHost && ownHost && refHost === ownHost.replace(/^www\./, "")) refHost = null; // internal navigation

  let channel: Channel = "direct_unknown";

  if (gclid || (utm.source === "google" && utm.medium && PAID_MEDIUMS.test(utm.medium))) {
    channel = "google_ads";
  } else if (yclid || (utm.source?.startsWith("yandex") && utm.medium && PAID_MEDIUMS.test(utm.medium))) {
    channel = "yandex";
  } else if (utm.source) {
    const hit = UTM_SOURCE_MAP.find(([re]) => re.test(utm.source!));
    if (hit) channel = hit[1];
    else if (utm.medium === "email") channel = "email";
    else if (utm.medium && PAID_MEDIUMS.test(utm.medium)) channel = "paid_other";
    else channel = "referral";
  } else if (refHost) {
    const ai = AI_REFERRERS.find(([re]) => re.test(refHost!));
    if (ai) channel = ai[1];
    else if (/(^|\.)google\.[a-z.]+$/.test(refHost)) channel = "google_organic";
    else if (/(^|\.)(yandex\.[a-z.]+|ya\.ru)$/.test(refHost)) channel = "yandex";
    else if (/(^|\.)bing\.com$/.test(refHost)) channel = "bing";
    else if (/(^|\.)(instagram\.com|l\.instagram\.com)$/.test(refHost)) channel = "instagram";
    else if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(refHost)) channel = "whatsapp";
    else channel = "referral";
  }

  // utm_source=chatgpt.com is appended by ChatGPT search to outbound links; keep
  // the raw value so the owner can see exactly what was received.
  return {
    channel,
    source: utm.source ?? refHost,
    medium: utm.medium,
    campaign: utm.campaign,
    content: utm.content,
    term: utm.term,
    referrerHost: refHost,
    landingPage: u.pathname,
    gclid,
    yclid,
    timestamp: now.toISOString(),
  };
}

/**
 * A new touch only overrides last-touch when it carries a real signal.
 * Plain internal or direct navigation keeps the previous attribution.
 */
export function shouldReplaceLastTouch(next: TouchPoint): boolean {
  return next.channel !== "direct_unknown";
}

export type AttributionRecord = {
  sessionId: string;
  firstTouch: TouchPoint;
  lastTouch: TouchPoint;
  landingPage: string;
};
