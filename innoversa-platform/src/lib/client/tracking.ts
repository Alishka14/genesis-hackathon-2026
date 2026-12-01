"use client";
/**
 * Browser side of the attribution system. Stores only campaign parameters,
 * referrer host and landing path (no personal data) in first-party storage —
 * no third-party cookies. Visitors can opt out (footer / privacy page).
 */
import "../zod-setup";
import { classifyTouch, shouldReplaceLastTouch, type AttributionRecord, type TouchPoint } from "../attribution";
import type { AnalyticsEvent, EventName } from "../analytics/events";

const FIRST = "inv_first_touch";
const LAST = "inv_last_touch";
const SESSION = "inv_session";
const OPT_OUT = "inv_analytics_opt_out";
const FIRST_TTL_MS = 90 * 86400000;

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const isOptedOut = () => safe(() => localStorage.getItem(OPT_OUT) === "1", false);
export function setOptOut(v: boolean) {
  safe(() => (v ? localStorage.setItem(OPT_OUT, "1") : localStorage.removeItem(OPT_OUT)), undefined);
  if (v) safe(() => [FIRST, LAST].forEach((k) => localStorage.removeItem(k)), undefined);
}

function sessionId(): string {
  return safe(() => {
    let id = sessionStorage.getItem(SESSION);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION, id);
    }
    return id;
  }, "no-storage-session");
}

let captured: AttributionRecord | null = null;

/** Called once per page load (before any event is sent). */
export function captureAttribution(): AttributionRecord {
  if (captured) return captured;
  const touch = classifyTouch({ url: location.href, referrer: document.referrer, ownHost: location.host });
  const sid = sessionId();
  if (isOptedOut()) {
    captured = { sessionId: sid, firstTouch: touch, lastTouch: touch, landingPage: touch.landingPage };
    return captured;
  }
  const read = (k: string) => safe(() => JSON.parse(localStorage.getItem(k) || "null") as TouchPoint | null, null);
  let first = read(FIRST);
  if (first && Date.now() - Date.parse(first.timestamp) > FIRST_TTL_MS) first = null;
  if (!first) {
    first = touch;
    safe(() => localStorage.setItem(FIRST, JSON.stringify(first)), undefined);
  }
  let last = read(LAST);
  const isNewSession = safe(() => !sessionStorage.getItem("inv_landing"), true);
  if (!last || shouldReplaceLastTouch(touch) || (isNewSession && !last)) {
    last = touch;
    safe(() => localStorage.setItem(LAST, JSON.stringify(last)), undefined);
  }
  if (isNewSession) safe(() => sessionStorage.setItem("inv_landing", touch.landingPage), undefined);
  const landing = safe(() => sessionStorage.getItem("inv_landing") || touch.landingPage, touch.landingPage);
  captured = { sessionId: sid, firstTouch: first, lastTouch: last, landingPage: landing };
  return captured;
}

export function getAttribution(): AttributionRecord | null {
  if (typeof window === "undefined") return null;
  return captureAttribution();
}

export function track(name: EventName, props: AnalyticsEvent["props"] = {}) {
  if (typeof window === "undefined" || isOptedOut()) return;
  const a = captureAttribution();
  const event: AnalyticsEvent = {
    name,
    sessionId: a.sessionId,
    path: location.pathname,
    ts: new Date().toISOString(),
    channel: a.lastTouch.channel,
    props,
  };
  const body = JSON.stringify({ events: [event] });
  // Production: also forward the same PII-free event to GA4 / Яндекс Метрика
  // via GTM, only after explicit consent and only with real IDs from the owner.
  if (navigator.sendBeacon) navigator.sendBeacon("/api/events/", new Blob([body], { type: "application/json" }));
  else void fetch("/api/events/", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
}

// Capture as early as possible (module evaluation), so a quick bounce from a
// UTM landing page still records the campaign before React effects run.
if (typeof window !== "undefined") {
  try {
    captureAttribution();
  } catch {
    /* never break the page because of analytics */
  }
}
