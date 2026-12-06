import { sql } from "drizzle-orm";
import type { Viewer } from "@amax/auth";
import type { Tx } from "@amax/db";
import { addMonths } from "@amax/core/form-dates";
import { countryName } from "../ui/parts";
import { employmentAt } from "./inforce";
import { readHr } from "./read";
import { entityToday } from "./zones";

export type Region = { name: string; label: string; today: string | null };
export type PersonOptions = { regions: Region[]; titles: string[]; departments: string[]; managers: { value: string; label: string; detail?: string }[] };

const texts = (rows: Record<string, unknown>[]) => rows.map((r) => String(r.v));

async function regionsOf(tx: Tx): Promise<Region[]> {
  const rows = await tx.execute(sql`select id, name, country from core.legal_entity order by name`);
  return Promise.all(rows.map(async (r) => ({ name: String(r.name), label: countryName(String(r.country), String(r.name)),
    today: await entityToday(tx, r.id as string).catch(() => null) })));
}

export const personOptions = (v: Viewer) => readHr(v, async (tx): Promise<PersonOptions> => {
  const [regions, titles, departments, managers] = await Promise.all([
    regionsOf(tx),
    tx.execute(sql`select distinct title as v from hr.person where status <> 'left' and title <> '' order by 1`),
    tx.execute(sql`select distinct emp.department as v from hr.person p ${employmentAt()} where p.status <> 'left' order by 1`),
    tx.execute(sql`select employee_no, name, title from hr.person where status = 'active' order by name`),
  ]);
  return { regions, titles: texts(titles), departments: texts(departments),
    managers: managers.map((m) => ({ value: String(m.employee_no), label: String(m.name), ...(m.title ? { detail: String(m.title) } : {}) })) };
});

export const sameNameNote = (v: Viewer, name?: string) => !name?.trim() ? Promise.resolve(undefined) : readHr(v, async (tx) => {
  const [p] = await tx.execute(sql`select name from hr.person where status <> 'left' and lower(name) = lower(${name.trim()}) limit 1`);
  return p ? `${String(p.name)} is already in People. Check this is someone new` : undefined;
});

function nextMonday(today: string) {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (((8 - d.getUTCDay()) % 7) || 7));
  return d.toISOString().slice(0, 10);
}

export const startChips = (today: string) => [
  { label: "Today", value: today },
  { label: "Next Monday", value: nextMonday(today) },
  { label: "1st of next month", value: `${addMonths(today, 1)!.slice(0, 7)}-01` },
];
