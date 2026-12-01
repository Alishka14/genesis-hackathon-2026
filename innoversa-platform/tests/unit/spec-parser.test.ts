import { describe, expect, it } from "vitest";
import { DEMO_SPECIFICATION, parseLine } from "@/lib/spec-parser";
import { catalog } from "@/lib/catalog/repository";

const products = catalog.products().map((p) => ({ slug: p.slug, name: p.name, code: p.code, tasks: p.tasks, materialType: p.materialType }));
const lines = DEMO_SPECIFICATION.split("\n").filter((l) => /^\d+\./.test(l)).map((l) => parseLine(l, products));

describe("specification assistant (simulation)", () => {
  it("extracts quantities and units", () => {
    expect(lines[1]).toMatchObject({ quantity: 1200, unit: "кг" });
    expect(lines[6]).toMatchObject({ quantity: 100, unit: "л" });
    expect(lines[5].quantity).toBeNull();
    expect(lines[5].missing).toContain("количество");
  });
  it("matches exact product codes", () => {
    expect(lines[1].match).toMatchObject({ slug: "politaks-22ep-2s", kind: "exact" });
    expect(lines[3].match?.slug).toBe("politaks-33ep-2sv");
  });
  it("never auto-substitutes: foreign materials only get analog candidates needing specialist confirmation", () => {
    expect(lines[0].match).toBeNull();
    expect(lines[0].analogs.length).toBeGreaterThan(0);
    expect(lines[0].missing.join()).toMatch(/подтверждения специалиста/);
  });
  it("fire protection lines report missing engineering inputs", () => {
    expect(lines[2].match).toBeNull();
    expect(lines[2].missing.join()).toMatch(/предел огнестойкости/);
  });
  it("short codes like «Р» do not create false exact matches", () => {
    expect(parseLine("1. Песок кварцевый — 10 кг", products).match).toBeNull();
  });
});
