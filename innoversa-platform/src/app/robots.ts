import type { MetadataRoute } from "next";
import { IS_PRODUCTION, SITE_URL } from "@/lib/site";

/**
 * Demo: everything blocked + X-Robots-Tag noindex (see next.config.ts).
 * Production (SITE_ENV=production, only after owner approval): search crawlers
 * — incl. OAI-SearchBot for ChatGPT search — may crawl public pages. Training
 * crawlers (GPTBot, Google-Extended, CCBot) are a separate owner decision;
 * default here is "disallow" until the owner explicitly opts in.
 * Private areas are always disallowed.
 */
const PRIVATE = ["/dashboard/", "/api/", "/*/specification-assistant/", "/*?*q=", "/*?*category=", "/*?*surface="];

export default function robots(): MetadataRoute.Robots {
  if (!IS_PRODUCTION) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const allowTraining = process.env.ALLOW_AI_TRAINING === "true";
  return {
    rules: [
      { userAgent: ["Googlebot", "Bingbot", "YandexBot", "OAI-SearchBot", "PerplexityBot", "DuckDuckBot"], allow: "/", disallow: PRIVATE },
      { userAgent: ["GPTBot", "Google-Extended", "CCBot", "ClaudeBot", "Applebot-Extended"], ...(allowTraining ? { allow: "/", disallow: PRIVATE } : { disallow: "/" }) },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
