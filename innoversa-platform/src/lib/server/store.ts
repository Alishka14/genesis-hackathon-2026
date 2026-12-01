import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { AnalyticsEvent } from "../analytics/events";
import { qualifyLead } from "../leads/qualification";
import type { Lead, LeadStatus, LeadSubmissionParsed } from "../leads/schema";
import { generateDemoData } from "../demo/seed";

/**
 * DEMO repository: JSON files in ./.data (git-ignored). Writes are serialised
 * through a promise chain. Replace with Prisma + PostgreSQL in production
 * (see docs/ARCHITECTURE.md); the exported functions are the contract.
 */
const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), ".data");
const LEADS = path.join(DATA_DIR, "leads.json");
const EVENTS = path.join(DATA_DIR, "events.json");
const MAX_EVENTS = 50_000;

let chain: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = chain.then(fn, fn);
  chain = next.catch(() => undefined);
  return next;
};

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(file: string, data: unknown) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data));
  await fs.rename(tmp, file);
}

let demoCache: ReturnType<typeof generateDemoData> | null = null;
const demo = () => (demoCache ??= generateDemoData());

export type DataScope = "all" | "real" | "demo";

export async function listLeads(scope: DataScope = "all"): Promise<Lead[]> {
  const real = await readJson<Lead[]>(LEADS, []);
  const all = scope === "real" ? real : scope === "demo" ? demo().leads : [...real, ...demo().leads];
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getLead(id: string): Promise<Lead | undefined> {
  return (await listLeads("all")).find((l) => l.id === id);
}

function newLeadId(now: Date) {
  const d = now.toISOString().slice(0, 10).replace(/-/g, "");
  return `INV-${d}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function createLead(sub: LeadSubmissionParsed, now = new Date()): Promise<Lead> {
  const { consent: _c, website: _w, ...rest } = sub;
  void _c;
  void _w;
  const lead: Lead = {
    ...rest,
    id: newLeadId(now),
    createdAt: now.toISOString(),
    status: "new",
    qualification: qualifyLead(sub),
    internalNotes: [],
    statusHistory: [{ at: now.toISOString(), status: "new" }],
    isDemo: false,
    consentAt: now.toISOString(),
  };
  await serial(async () => {
    const leads = await readJson<Lead[]>(LEADS, []);
    leads.push(lead);
    await writeJson(LEADS, leads);
  });
  return lead;
}

export async function updateLead(id: string, patch: { status?: LeadStatus; note?: string }): Promise<Lead | null> {
  return serial(async () => {
    const leads = await readJson<Lead[]>(LEADS, []);
    let lead = leads.find((l) => l.id === id);
    if (!lead) {
      // Demo leads are editable in-session: copy-on-write into the local store.
      const d = demo().leads.find((l) => l.id === id);
      if (!d) return null;
      lead = structuredClone(d);
      demo().leads.splice(demo().leads.indexOf(d), 1);
      leads.push(lead);
    }
    const at = new Date().toISOString();
    if (patch.status && patch.status !== lead.status) {
      lead.status = patch.status;
      lead.statusHistory.push({ at, status: patch.status });
    }
    if (patch.note) lead.internalNotes.push({ at, text: patch.note });
    await writeJson(LEADS, leads);
    return lead;
  });
}

export async function appendEvents(batch: AnalyticsEvent[]) {
  await serial(async () => {
    const events = await readJson<AnalyticsEvent[]>(EVENTS, []);
    events.push(...batch);
    await writeJson(EVENTS, events.slice(-MAX_EVENTS));
  });
}

export async function listEvents(scope: DataScope = "all"): Promise<AnalyticsEvent[]> {
  const real = await readJson<AnalyticsEvent[]>(EVENTS, []);
  return scope === "real" ? real : scope === "demo" ? demo().events : [...real, ...demo().events];
}
