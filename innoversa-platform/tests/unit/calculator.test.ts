import { describe, expect, it } from "vitest";
import { calculate, defaultsFromProduct } from "@/lib/calculator";
import { catalog } from "@/lib/catalog/repository";

describe("calculate — per layer", () => {
  it("multiplies area × rate × layers × reserve", () => {
    const r = calculate({ areaM2: 1000, rate: 0.4, rateUnit: "kg", basis: "per_layer", layers: 2, reservePercent: 10, packageSize: 28, packageUnit: "kg" });
    expect(r.theoretical).toBe(800);
    expect(r.withReserve).toBe(880);
    expect(r.packages).toBe(32); // 880/28 = 31.43 → 32
    expect(r.unit).toBe("kg");
  });

  it("does not add a package because of floating point noise", () => {
    const r = calculate({ areaM2: 100, rate: 0.25, rateUnit: "kg", basis: "per_layer", layers: 1, reservePercent: 0, packageSize: 25, packageUnit: "kg" });
    expect(r.withReserve).toBe(25);
    expect(r.packages).toBe(1);
  });

  it("rounds packages up", () => {
    const r = calculate({ areaM2: 101, rate: 0.25, rateUnit: "kg", basis: "per_layer", layers: 1, reservePercent: 0, packageSize: 25, packageUnit: "kg" });
    expect(r.packages).toBe(2);
  });

  it("supports litres", () => {
    const r = calculate({ areaM2: 50, rate: 0.2, rateUnit: "l", basis: "per_layer", layers: 3, reservePercent: 0, packageSize: 10, packageUnit: "l" });
    expect(r.withReserve).toBe(30);
    expect(r.unit).toBe("l");
    expect(r.packages).toBe(3);
  });
});

describe("calculate — bases that must NOT multiply by layers", () => {
  it("system_total ignores layer count", () => {
    const one = calculate({ areaM2: 100, rate: 1, rateUnit: "kg", basis: "system_total", layers: 1, reservePercent: 0 });
    const three = calculate({ areaM2: 100, rate: 1, rateUnit: "kg", basis: "system_total", layers: 3, reservePercent: 0 });
    expect(one.withReserve).toBe(100);
    expect(three.withReserve).toBe(100);
  });

  it("per_thickness scales by project thickness / reference thickness", () => {
    // Политакс 99AK 1: 1.2 kg/m² at 0.75 mm → at 1.5 mm = 2.4 kg/m²
    const r = calculate({ areaM2: 100, rate: 1.2, rateUnit: "kg", basis: "per_thickness", referenceThicknessMm: 0.75, thicknessMm: 1.5, layers: 4, reservePercent: 0 });
    expect(r.withReserve).toBe(240);
  });

  it("per_thickness requires a thickness", () => {
    expect(() => calculate({ areaM2: 100, rate: 1.2, rateUnit: "kg", basis: "per_thickness", referenceThicknessMm: 0.75, reservePercent: 0 })).toThrow();
  });
});

describe("calculate — unit safety", () => {
  it("does not convert kg to litre packages without density", () => {
    const r = calculate({ areaM2: 100, rate: 0.3, rateUnit: "kg", basis: "per_layer", layers: 1, reservePercent: 0, packageSize: 20, packageUnit: "l" });
    expect(r.packages).toBeNull();
    expect(r.packageNote).toMatch(/плотности/);
  });

  it("converts only with confirmed density", () => {
    const r = calculate({ areaM2: 100, rate: 0.3, rateUnit: "kg", basis: "per_layer", layers: 1, reservePercent: 0, packageSize: 10, packageUnit: "l", density: 1.5 });
    // 30 kg / 1.5 kg/l = 20 l → 2 × 10 l
    expect(r.packages).toBe(2);
  });

  it("rejects invalid input", () => {
    expect(() => calculate({ areaM2: -5, rate: 0.3, rateUnit: "kg", basis: "per_layer" })).toThrow();
    expect(() => calculate({ areaM2: 10, rate: 0, rateUnit: "kg", basis: "per_layer" })).toThrow();
    expect(() => calculate({ areaM2: 10, rate: 0.3, rateUnit: "kg", basis: "per_layer", reservePercent: 80 })).toThrow();
  });
});

describe("defaults from catalog data", () => {
  it("uses the upper bound of the published range", () => {
    const d = defaultsFromProduct(catalog.product("politaks-22ep-2s")!);
    expect(d.rate).toBe(0.4);
    expect(d.rateMin).toBe(0.3);
    expect(d.packageSize).toBe(28);
  });
  it("reports missing rate for products without published consumption", () => {
    expect(defaultsFromProduct(catalog.product("protherma-o")!).hasRate).toBe(false);
  });
  it("every product with per_thickness basis has a reference thickness", () => {
    for (const p of catalog.products()) if (p.consumption?.basis === "per_thickness") expect(p.consumption.referenceThicknessMm).toBeGreaterThan(0);
  });
});
