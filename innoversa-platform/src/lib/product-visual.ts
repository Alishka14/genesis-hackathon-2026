/**
 * Schematic product "technical label" in SVG. Used instead of photographs:
 * no licensed photos were provided, and manufacturer photos on Satu.kz are
 * not licensed for reuse here. Replace with owner-supplied photos in production.
 * Pure function — shared by the asset script and tests. No path aliases.
 */
export type VisualInput = {
  code: string;
  title: string;
  manufacturer: string;
  packageLabel: string;
  categoryLabel: string;
  accentIndex: number;
};

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);

function wrap(text: string, max: number, lines: number): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      out.push(cur.trim());
      cur = w;
    } else cur += " " + w;
  }
  if (cur.trim()) out.push(cur.trim());
  if (out.length > lines) {
    const cut = out.slice(0, lines);
    cut[lines - 1] = cut[lines - 1].replace(/.{0,2}$/, "…");
    return cut;
  }
  return out;
}

export function productVisualSvg(v: VisualInput): string {
  const shades = ["#F97316", "#E2E8F0", "#94A3B8", "#F5F5F2"];
  const band = shades[v.accentIndex % shades.length];
  const title = wrap(v.title, 24, 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${esc(`Схема упаковки: ${v.code}`)}">
<rect width="800" height="600" fill="#101820"/>
<g stroke="#2A3541" stroke-width="1">${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="600"/>`).join("")}${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${i * 50}" x2="800" y2="${i * 50}"/>`).join("")}</g>
<g transform="translate(530 120) scale(0.95)" fill="none" stroke="#F5F5F2" stroke-width="2">
  <path d="M20 40 L200 40 L188 360 L32 360 Z" fill="#1B2530"/>
  <rect x="10" y="22" width="200" height="18" fill="#2A3541"/>
  <path d="M60 22 Q110 -18 160 22" stroke-width="3"/>
  <rect x="36" y="130" width="150" height="120" fill="${band}" stroke="none"/>
  <text x="111" y="200" fill="#101820" stroke="none" font-family="IBM Plex Mono, monospace" font-size="20" text-anchor="middle" font-weight="500">${esc(v.packageLabel.slice(0, 14))}</text>
</g>
<g stroke="#64748B" stroke-width="1" fill="none">
  <line x1="505" y1="160" x2="505" y2="470"/><line x1="499" y1="160" x2="511" y2="160"/><line x1="499" y1="470" x2="511" y2="470"/>
  <line x1="560" y1="510" x2="720" y2="510"/><line x1="560" y1="504" x2="560" y2="516"/><line x1="720" y1="504" x2="720" y2="516"/>
</g>
<rect x="48" y="48" width="8" height="64" fill="#F97316"/>
<text x="72" y="70" fill="#94A3B8" font-family="IBM Plex Mono, monospace" font-size="16" letter-spacing="2">${esc(v.categoryLabel.toUpperCase().slice(0, 34))}</text>
<text x="72" y="104" fill="#F5F5F2" font-family="IBM Plex Mono, monospace" font-size="30" font-weight="500">${esc(v.code.slice(0, 22))}</text>
${title.map((t, i) => `<text x="48" y="${200 + i * 34}" fill="#F5F5F2" font-family="Inter, Helvetica, Arial, sans-serif" font-size="26" font-weight="600">${esc(t)}</text>`).join("")}
<text x="48" y="520" fill="#94A3B8" font-family="IBM Plex Mono, monospace" font-size="16">${esc(v.manufacturer)}</text>
<text x="48" y="552" fill="#64748B" font-family="IBM Plex Mono, monospace" font-size="13">СХЕМАТИЧНОЕ ИЗОБРАЖЕНИЕ · НЕ ФОТОГРАФИЯ ТОВАРА</text>
</svg>`;
}
