import { beforeAll, describe, expect, it } from "vitest";
import type { SqlValue } from "../src/domain/resultComparison";
import { SqlJsEngine } from "../src/engine/SqlJsEngine";
import type { SqlSession } from "../src/engine/SqlEngine";
import { CASE_SEED_SQL } from "../src/content/caseSeed";
import { CHAPTERS } from "../src/content/chapters";
import { SUSPECTS } from "../src/content/story";
import { SubmissionEvaluator } from "../src/game/submissionEvaluator";
import { hardcodedQueryFor } from "./helpers";

/** What each chapter's teacher solution must return on the real case file. */
const EXPECTED_RESULTS: Record<string, SqlValue[][]> = {
  "01-la-lista": [
    ["Tomás", "Ibarra", "Jefe de seguridad"],
    ["Gaspar", "Leal", "Camarero"],
    ["Valeria", "Mora", "Abogada"],
    ["Carla", "Núñez", "Chef"],
    ["Lucía", "Paredes", "Recepcionista"],
    ["Marina", "Quiroga", "Esposa"],
    ["Dante", "Roca", "Socio inversor"],
    ["Rodrigo", "Salas", "Gerente"],
    ["Irene", "Solís", "Periodista"],
    ["Elena", "Vidal", "Contable"],
  ],
  "02-quien-subio": [["Marina", "Quiroga"], ["Rodrigo", "Salas"], ["Tomás", "Ibarra"]],
  "03-visitas-repetidas": [["Rodrigo", "Salas", 2, "2026-11-14 23:05:30"]],
  "04-sigue-el-dinero": [
    ["Consultoría Aurora SL", "Vidal", 154000],
    ["Inversiones Roca SL", "Roca", 70000],
    ["Bodegas del Sur", null, 61000],
    ["Suministros Levante SL", null, 52500],
  ],
  "05-llamadas": [
    ["Elena", "Vidal", "2026-11-14 22:48:00", 140],
    ["Marina", "Quiroga", "2026-11-14 22:52:10", 30],
    ["Rodrigo", "Salas", "2026-11-14 23:00:40", 200],
    ["Elena", "Vidal", "2026-11-14 23:06:00", 15],
  ],
  "06-sin-coartada": [["Elena", "Vidal"], ["Irene", "Solís"]],
  "07-testimonios": [
    ["Tomás", "Ibarra", "garaje"],
    ["Lucía", "Paredes", "ascensor"],
    ["Irene", "Solís", "garaje"],
  ],
  "08-viaje-imposible": [["Tomás", "Ibarra", "Despacho Ático", "Garaje Subterráneo", 35]],
  "09-matriculas": [
    ["Dante", "Roca", "DRC-0007", "negro"],
    ["Elena", "Vidal", "GXH-4021", "gris"],
    ["Rodrigo", "Salas", "MJK-9910", "azul"],
    ["Marina", "Quiroga", "MQ-5500", "blanco"],
  ],
  "10-el-culpable": [["Elena", "Vidal", 154000, 2, "GXH-4021"]],
};

let caseBytes: Uint8Array;
let engine: SqlJsEngine;
let evaluator: SubmissionEvaluator;
let realSession: SqlSession;

beforeAll(async () => {
  engine = await SqlJsEngine.create();
  const seed = await engine.openSession({ script: CASE_SEED_SQL });
  caseBytes = await seed.snapshot();
  evaluator = new SubmissionEvaluator(engine, caseBytes);
  realSession = await engine.openSession({ bytes: caseBytes, readOnly: true });
});

describe("the case file", () => {
  it("has ten chapters in order with unique ids", () => {
    expect(CHAPTERS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(CHAPTERS.map((c) => c.id)).size).toBe(10);
    expect(CHAPTERS.map((c) => c.id)).toEqual(Object.keys(EXPECTED_RESULTS));
  });

  it("only mentions suspects that exist", () => {
    const known = new Set(SUSPECTS.map((s) => s.id));
    for (const chapter of CHAPTERS) {
      for (const update of chapter.finding.updates) expect(known.has(update.suspectId)).toBe(true);
    }
  });

  it("gives every chapter three hints, a lesson and a debrief", () => {
    for (const chapter of CHAPTERS) {
      expect(chapter.hints.every((hint) => hint.length > 10)).toBe(true);
      expect(chapter.lesson.length).toBeGreaterThan(0);
      expect(chapter.debrief.length).toBeGreaterThan(20);
    }
  });
});

describe.each(CHAPTERS)("chapter $number: $title", (chapter) => {
  it("solution returns exactly what the story says", async () => {
    const outcome = await realSession.run(chapter.solution);
    expect(outcome.ok).toBe(true);
    if (outcome.ok) expect(outcome.result.rows).toEqual(EXPECTED_RESULTS[chapter.id]);
  });

  it("is accepted by the evaluator", async () => {
    expect(await evaluator.evaluate(chapter, chapter.solution)).toMatchObject({ kind: "correct" });
  });

  it("rejects a hardcoded copy of the answer", async () => {
    const answer = EXPECTED_RESULTS[chapter.id];
    const columns = answer[0].map((_, i) => `c${i}`);
    const verdict = await evaluator.evaluate(chapter, hardcodedQueryFor({ columns, rows: answer }));
    expect(verdict).toMatchObject({ kind: "hardcoded" });
  });

  it("changes its answer on the variant database", async () => {
    const twin = await engine.openSession({ bytes: caseBytes, script: chapter.variantPatch, readOnly: true });
    const original = await realSession.run(chapter.solution);
    const variant = await twin.run(chapter.solution);
    expect(variant.ok && original.ok && JSON.stringify(variant.result.rows) !== JSON.stringify(original.result.rows)).toBe(true);
  });
});
