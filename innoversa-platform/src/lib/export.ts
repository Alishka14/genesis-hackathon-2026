/**
 * Lead export: CSV (UTF-8 with BOM for Excel) and a dependency-free minimal
 * XLSX writer (Office Open XML, stored ZIP). Avoids pulling a spreadsheet
 * library with a large attack surface into the demo.
 */
import { CHANNELS } from "./attribution";
import { LEAD_ORIGINS, LEAD_STATUSES, OBJECT_TYPES, QUALIFICATION_LABELS, type Lead } from "./leads/schema";

export const EXPORT_COLUMNS: Array<[string, (l: Lead) => string | number]> = [
  ["ID", (l) => l.id],
  ["Дата", (l) => l.createdAt],
  ["Тестовая", (l) => (l.isDemo ? "да" : "нет")],
  ["Статус", (l) => LEAD_STATUSES[l.status]],
  ["Квалификация", (l) => QUALIFICATION_LABELS[l.qualification.tier]],
  ["Баллы", (l) => l.qualification.score],
  ["Контакт", (l) => l.contactName],
  ["Компания", (l) => l.company],
  ["Телефон", (l) => l.phone],
  ["E-mail", (l) => l.email],
  ["Город", (l) => l.city],
  ["Тип объекта", (l) => (l.objectType ? OBJECT_TYPES[l.objectType] : "")],
  ["Проект", (l) => l.projectName],
  ["Материалы", (l) => l.materials.map((m) => m.name + (m.quantity ? ` (${m.quantity})` : "")).join("; ")],
  ["Площадь, м²", (l) => l.areaM2 ?? ""],
  ["Расчёты", (l) => l.calculations.map((c) => `${c.productName}: ${c.withReserve} ${c.rateUnit}${c.packages ? `, ${c.packages} уп.` : ""}`).join("; ")],
  ["Срок поставки", (l) => l.deliveryDate],
  ["Файлы", (l) => l.files.map((f) => f.name).join("; ")],
  ["Источник заявки", (l) => LEAD_ORIGINS[l.origin]],
  ["Канал (last touch)", (l) => CHANNELS[l.attribution?.lastTouch.channel ?? "direct_unknown"]],
  ["Канал (first touch)", (l) => CHANNELS[l.attribution?.firstTouch.channel ?? "direct_unknown"]],
  ["UTM campaign", (l) => l.attribution?.lastTouch.campaign ?? ""],
  ["Первая страница", (l) => l.attribution?.landingPage ?? ""],
  ["Комментарий", (l) => l.comment],
];

/** Neutralise spreadsheet formula injection (=, +, -, @ at cell start). */
export function safeCell(v: string | number): string | number {
  if (typeof v === "number") return v;
  return /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
}

export function toCsv(leads: Lead[]): string {
  const esc = (v: string | number) => {
    const s = String(safeCell(v));
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = [EXPORT_COLUMNS.map(([h]) => h), ...leads.map((l) => EXPORT_COLUMNS.map(([, f]) => f(l)))];
  return "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
}

// ---------- minimal XLSX ----------
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Uint8Array) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipStore(files: Array<{ name: string; data: Uint8Array }>): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc = crc32(f.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, 0, true); // stored
    local.setUint32(14, crc, true);
    local.setUint32(18, f.data.length, true);
    local.setUint32(22, f.data.length, true);
    local.setUint16(26, name.length, true);
    chunks.push(new Uint8Array(local.buffer), name, f.data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, f.data.length, true);
    cd.setUint32(24, f.data.length, true);
    cd.setUint16(28, name.length, true);
    cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  const all = [...chunks, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((s, c) => s + c.length, 0));
  let p = 0;
  for (const c of all) {
    out.set(c, p);
    p += c.length;
  }
  return out;
}

const xmlEsc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");

function colName(i: number) {
  let s = "";
  for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s;
  return s;
}

export function toXlsx(leads: Lead[]): Uint8Array {
  const rows = [EXPORT_COLUMNS.map(([h]) => h as string | number), ...leads.map((l) => EXPORT_COLUMNS.map(([, f]) => safeCell(f(l))))];
  const sheetRows = rows
    .map(
      (r, ri) =>
        `<row r="${ri + 1}">${r
          .map((v, ci) => {
            const ref = `${colName(ci)}${ri + 1}`;
            return typeof v === "number"
              ? `<c r="${ref}"><v>${v}</v></c>`
              : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
          })
          .join("")}</row>`,
    )
    .join("");
  const enc = new TextEncoder();
  const f = (name: string, s: string) => ({ name, data: enc.encode(s) });
  return zipStore([
    f(
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    ),
    f(
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    f(
      "xl/workbook.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Заявки" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    f(
      "xl/_rels/workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    ),
    f(
      "xl/worksheets/sheet1.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`,
    ),
  ]);
}
