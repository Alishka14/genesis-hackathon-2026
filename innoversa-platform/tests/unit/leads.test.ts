import { describe, expect, it } from "vitest";
import { qualifyLead } from "@/lib/leads/qualification";
import { leadSubmissionSchema } from "@/lib/leads/schema";
import { toCsv, toXlsx, safeCell } from "@/lib/export";
import { generateDemoData } from "@/lib/demo/seed";
import { computeMetrics } from "@/lib/analytics/metrics";
import { analyticsEventSchema } from "@/lib/analytics/events";
import { catalog, searchProducts } from "@/lib/catalog/repository";

const minimal = { contactName: "Иван", phone: "+7 701 123 45 67", consent: true as const };

describe("lead validation", () => {
  it("accepts the minimal first contact (name + phone + consent)", () => {
    expect(leadSubmissionSchema.safeParse(minimal).success).toBe(true);
  });
  it("rejects bad phone, missing consent, bad e-mail and honeypot", () => {
    expect(leadSubmissionSchema.safeParse({ ...minimal, phone: "12" }).success).toBe(false);
    expect(leadSubmissionSchema.safeParse({ ...minimal, consent: false }).success).toBe(false);
    expect(leadSubmissionSchema.safeParse({ ...minimal, email: "nope" }).success).toBe(false);
    expect(leadSubmissionSchema.safeParse({ ...minimal, website: "http://spam" }).success).toBe(false);
  });
});

describe("qualification", () => {
  it("minimal contact → insufficient information (but never rejected)", () => {
    const q = qualifyLead(leadSubmissionSchema.parse(minimal));
    expect(q.tier).toBe("insufficient");
    expect(q.reasons.length).toBeGreaterThan(0);
  });
  it("consultation request", () => {
    expect(qualifyLead(leadSubmissionSchema.parse({ ...minimal, requestType: "consultation" })).tier).toBe("consultation");
  });
  it("company + materials → standard B2B", () => {
    const q = qualifyLead(leadSubmissionSchema.parse({ ...minimal, company: "ТОО Тест", materials: [{ slug: "politaks-22ep-2s", name: "22EP 2S" }] }));
    expect(q.tier).toBe("standard_b2b");
  });
  it("company + large area + object + specification → large project", () => {
    const q = qualifyLead(
      leadSubmissionSchema.parse({
        ...minimal,
        company: "ТОО Тест",
        objectType: "skladskie-kompleksy",
        projectName: "Склад",
        areaM2: 5000,
        files: [{ name: "spec.pdf", size: 100, type: "application/pdf" }],
      }),
    );
    expect(q.tier).toBe("large_project");
    expect(q.reasons.join(" ")).toMatch(/5000 м²/);
  });
});

describe("export", () => {
  const { leads } = generateDemoData();
  it("CSV has BOM, header and one row per lead", () => {
    const csv = toCsv(leads.slice(0, 3));
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv.split("\r\n")).toHaveLength(4);
  });
  it("neutralises formula injection", () => {
    expect(safeCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(safeCell(42)).toBe(42);
  });
  it("XLSX is a valid ZIP container", () => {
    const x = toXlsx(leads.slice(0, 2));
    expect(x[0]).toBe(0x50);
    expect(x[1]).toBe(0x4b);
  });
});

describe("demo data and metrics", () => {
  const { leads, events } = generateDemoData();
  it("all demo leads are flagged as demo and fictitious", () => {
    expect(leads.length).toBeGreaterThan(10);
    for (const l of leads) {
      expect(l.isDemo).toBe(true);
      expect(l.contactName).toMatch(/Тестовый/);
    }
  });
  it("demo events contain no personal data and pass the schema", () => {
    for (const e of events.slice(0, 500)) expect(analyticsEventSchema.safeParse(e).success).toBe(true);
  });
  it("computes channel metrics with leads vs. sessions", () => {
    const m = computeMetrics(events, leads);
    expect(m.visitors).toBeGreaterThan(0);
    expect(m.leads).toBe(leads.length);
    expect(m.channels.reduce((s, c) => s + c.leads, 0)).toBe(leads.length);
    expect(m.conversion).toBeCloseTo(leads.length / m.visitors);
  });
});

describe("catalog search", () => {
  const all = catalog.products();
  it("finds by product code regardless of Latin/Cyrillic look-alikes", () => {
    expect(searchProducts(all, { q: "99ЕР" }).map((p) => p.slug)).toContain("politaks-99ep-2");
    expect(searchProducts(all, { q: "22ep 2s" }).map((p) => p.slug)).toContain("politaks-22ep-2s");
  });
  it("finds by purpose and manufacturer", () => {
    expect(searchProducts(all, { q: "огнезащита" }).length).toBeGreaterThanOrEqual(4);
    expect(searchProducts(all, { q: "Protherm" }).every((p) => p.manufacturer === "protherm")).toBe(true);
  });
  it("filters by surface, category and task", () => {
    expect(searchProducts(all, { surface: "asphalt" }).map((p) => p.slug)).toEqual(["politaks-11ak-1-75"]);
    expect(searchProducts(all, { category: "ognezaschitnye-pokrytiya" })).toHaveLength(4);
    expect(searchProducts(all, { task: "promyshlennye-poly" }).length).toBeGreaterThan(3);
  });
});
