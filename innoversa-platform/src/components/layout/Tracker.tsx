"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution, track } from "@/lib/client/tracking";
import type { AnalyticsEvent, EventName } from "@/lib/analytics/events";

/** Captures attribution on first load and sends page_view on each navigation. Also closes the mobile menu. */
export function Tracker() {
  const pathname = usePathname();
  useEffect(() => {
    captureAttribution();
    track("page_view");
    document.querySelectorAll("header details[open]").forEach((d) => d.removeAttribute("open"));
  }, [pathname]);
  return null;
}

export function TrackOnMount({ name, props }: { name: EventName; props?: AnalyticsEvent["props"] }) {
  const key = JSON.stringify(props ?? {});
  useEffect(() => {
    track(name, JSON.parse(key));
  }, [name, key]);
  return null;
}
