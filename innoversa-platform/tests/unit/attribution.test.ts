import { describe, expect, it } from "vitest";
import { classifyTouch, shouldReplaceLastTouch } from "@/lib/attribution";

const base = "https://demo.innoversa.kz/ru/products/politaks-99ep-2/";
const c = (query: string, referrer: string | null = null) => classifyTouch({ url: base + query, referrer, ownHost: "demo.innoversa.kz" });

describe("classifyTouch", () => {
  it("marks no signal as Direct / Unknown — never invents a source", () => {
    const t = c("");
    expect(t.channel).toBe("direct_unknown");
    expect(t.source).toBeNull();
    expect(t.landingPage).toBe("/ru/products/politaks-99ep-2/");
  });

  it("stores all five UTM parameters", () => {
    const t = c("?utm_source=Google&utm_medium=cpc&utm_campaign=ogne_astana&utm_content=ad1&utm_term=огнезащита");
    expect(t).toMatchObject({ channel: "google_ads", source: "google", medium: "cpc", campaign: "ogne_astana", content: "ad1", term: "огнезащита" });
  });

  it("gclid means Google Ads", () => {
    expect(c("?gclid=abc").channel).toBe("google_ads");
    expect(c("?gclid=abc").gclid).toBe("abc");
  });

  it("classifies organic search referrers", () => {
    expect(c("", "https://www.google.com/").channel).toBe("google_organic");
    expect(c("", "https://www.google.kz/").channel).toBe("google_organic");
    expect(c("", "https://yandex.kz/search/?text=x").channel).toBe("yandex");
    expect(c("", "https://ya.ru/").channel).toBe("yandex");
    expect(c("", "https://www.bing.com/").channel).toBe("bing");
  });

  it("classifies AI assistants by referrer and by utm_source", () => {
    expect(c("", "https://chatgpt.com/").channel).toBe("chatgpt");
    expect(c("?utm_source=chatgpt.com").channel).toBe("chatgpt");
    expect(c("", "https://gemini.google.com/app").channel).toBe("gemini");
    expect(c("", "https://www.perplexity.ai/search").channel).toBe("perplexity");
    expect(c("", "https://copilot.microsoft.com/").channel).toBe("copilot");
  });

  it("classifies social and messengers", () => {
    expect(c("", "https://l.instagram.com/").channel).toBe("instagram");
    expect(c("?utm_source=whatsapp&utm_medium=messenger").channel).toBe("whatsapp");
  });

  it("treats unknown external referrers as referral, internal as no signal", () => {
    expect(c("", "https://some-portal.kz/list").channel).toBe("referral");
    expect(c("", "https://demo.innoversa.kz/ru/").channel).toBe("direct_unknown");
  });

  it("Yandex Direct click id", () => {
    expect(c("?yclid=123").channel).toBe("yandex");
  });

  it("only real signals replace last touch", () => {
    expect(shouldReplaceLastTouch(c(""))).toBe(false);
    expect(shouldReplaceLastTouch(c("?utm_source=instagram"))).toBe(true);
  });

  it("truncates oversized parameters", () => {
    expect(c("?utm_campaign=" + "x".repeat(500)).campaign!.length).toBe(200);
  });
});
