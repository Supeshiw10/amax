import { z } from "zod";
import { sql } from "drizzle-orm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CardForm } from "@amax/core";
import { hasDb } from "@amax/db/testdb";
import { checkInput } from "@amax/chat/edits";
import { addPersonCard } from "@amax/hr/server/add-person-card";
import { hrDatabase } from "@amax/hr/tests/setup";
import type { RegisteredTool } from "@amax/mcp";
import { FormQuestion } from "../components/chat/FormQuestion";
import { startValues } from "../components/chat/form-values";

const draft = z.object({ name: z.string().optional(), onProbation: z.enum(["yes", "no"]).optional(), joinedOn: z.string().min(10, "Pick a real start date").optional() });
const tool = { input: draft, draft } as unknown as RegisteredTool;
const form: CardForm = { fields: [{ name: "name", label: "Name", kind: "text" }, { name: "joinedOn", label: "Start date", kind: "text" },
  { name: "onProbation", label: "Contract type", kind: "chips", options: [{ value: "no", label: "Permanent" }, { value: "yes", label: "Probation" }] }],
  required: ["name", "joinedOn", "onProbation"], ask: { open: true, questions: {} } };
const asked = async (values: Record<string, string>) => {
  const r = await checkInput(tool, {} as never, values, true);
  const check = "refused" in r ? r.refused : {};
  return renderToStaticMarkup(createElement(FormQuestion, { form, values, check, verified: false, checking: false, busy: false, onValue: () => {}, onDone: () => {}, onFill: () => {}, onCancel: () => {} }));
};

describe("210 review round 3", () => {
  it.each([
    ["a required choice not asked yet", { name: "Nimal Perera", joinedOn: "", onProbation: "" }, "Fill this in", false],
    ["a later answer that's wrong", { name: "Nimal Perera", joinedOn: "soon", onProbation: "no" }, "Pick a real start date", true],
  ])("the first question shows %s: %#", async (_name, values, message, shown) => {
    expect((await asked(values)).includes(message)).toBe(shown);
  });
});

describe.skipIf(!hasDb)("210 review round 3 (Postgres)", () => {
  let db: Awaited<ReturnType<typeof hrDatabase>>;
  let lanka: string;
  beforeAll(async () => {
    db = await hrDatabase();
    lanka = String((await db.tx((tx) => tx.execute(sql`select name from core.legal_entity where country = 'LK'`)))[0].name);
  }, 60_000);
  afterAll(() => db?.t.drop());

  it.each([["Sri Lanka"], ["sri lanka"], ["LK"]])("the card starts on the full entity name for %s", async (entity) => {
    const card = await addPersonCard(await db.as("sahan"), { entity });
    expect(startValues(card.form!, { entity }).entity).toBe(lanka);
  });
});
