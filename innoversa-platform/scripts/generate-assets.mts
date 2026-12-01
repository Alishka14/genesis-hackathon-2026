/**
 * Generates schematic product SVGs into public/products from the catalog JSON.
 * Runs automatically before dev/build (see package.json). Node ≥ 22.18 strips types natively.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { productVisualSvg } from "../src/lib/product-visual.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "src/content/catalog/products.json"), "utf8"));
const categories = JSON.parse(readFileSync(join(root, "src/content/catalog/categories.json"), "utf8"));
const manufacturers = JSON.parse(readFileSync(join(root, "src/content/catalog/manufacturers.json"), "utf8"));

const out = join(root, "public/products");
mkdirSync(out, { recursive: true });
products.forEach((p: any, i: number) => {
  const cat = categories.find((c: any) => c.slug === p.category);
  const m = manufacturers.find((x: any) => x.slug === p.manufacturer);
  const svg = productVisualSvg({
    code: p.code ?? p.name.split(" ").slice(-2).join(" "),
    title: p.name,
    manufacturer: m?.name ?? "",
    packageLabel: p.packages[0] ? `${String(p.packages[0].size).replace(".", ",")} ${p.packages[0].unit === "kg" ? "кг" : "л"}` : "—",
    categoryLabel: cat?.name ?? "",
    accentIndex: categories.indexOf(cat),
  });
  writeFileSync(join(out, `${p.slug}.svg`), svg);
  void i;
});
console.log(`generated ${products.length} product visuals`);
