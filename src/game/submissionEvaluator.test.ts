import { beforeAll, describe, expect, it } from "vitest";
import { hardcodedQueryFor } from "../../tests/helpers";
import { SqlJsEngine } from "../engine/SqlJsEngine";
import type { Chapter } from "./chapter";
import { SubmissionEvaluator } from "./submissionEvaluator";

const CASE_SCRIPT = `
  CREATE TABLE personas (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL, edad INTEGER NOT NULL);
  INSERT INTO personas VALUES (1, 'Ana', 30), (2, 'Beto', 45), (3, 'Carla', 52);
`;

const baseChapter: Chapter = {
  id: "fixture",
  number: 1,
  title: "Mayores de 40",
  concept: "WHERE",
  lesson: [],
  mission: "Nombres de las personas mayores de 40, de menor a mayor edad.",
  solution: "SELECT nombre FROM personas WHERE edad > 40 ORDER BY edad",
  ordered: true,
  variantPatch: "INSERT INTO personas VALUES (4, 'Dario', 41)",
  hints: ["a", "b", "c"],
  debrief: "",
  finding: { headline: "", story: "", updates: [] },
};

let evaluator: SubmissionEvaluator;

beforeAll(async () => {
  const engine = await SqlJsEngine.create();
  const seed = await engine.openSession({ script: CASE_SCRIPT });
  evaluator = new SubmissionEvaluator(engine, await seed.snapshot());
});

describe("SubmissionEvaluator", () => {
  it("blocks statements that would modify the evidence", async () => {
    const verdict = await evaluator.evaluate(baseChapter, "DELETE FROM personas");
    expect(verdict).toMatchObject({ kind: "blocked" });
  });

  it("surfaces SQL errors in plain language", async () => {
    const verdict = await evaluator.evaluate(baseChapter, "SELECT nombre FROM gente");
    expect(verdict).toMatchObject({ kind: "error" });
    if (verdict.kind === "error") expect(verdict.message).toMatch(/gente/);
  });

  it("accepts the teacher's solution", async () => {
    expect(await evaluator.evaluate(baseChapter, baseChapter.solution)).toMatchObject({ kind: "correct" });
  });

  it("accepts a differently written but equivalent query", async () => {
    const sql = "SELECT p.nombre FROM personas AS p WHERE NOT p.edad <= 40 ORDER BY p.edad ASC;";
    expect(await evaluator.evaluate(baseChapter, sql)).toMatchObject({ kind: "correct" });
  });

  it("tells how many rows are missing without giving the answer away", async () => {
    const verdict = await evaluator.evaluate(baseChapter, "SELECT nombre FROM personas WHERE edad > 50");
    expect(verdict).toMatchObject({ kind: "incorrect" });
    if (verdict.kind === "incorrect") {
      expect(verdict.feedback.join(" ")).toMatch(/falta/i);
      expect(verdict.feedback.join(" ")).not.toContain("Beto");
    }
  });

  it("points at ORDER BY when only the order is wrong", async () => {
    const verdict = await evaluator.evaluate(baseChapter, "SELECT nombre FROM personas WHERE edad > 40 ORDER BY edad DESC");
    expect(verdict).toMatchObject({ kind: "incorrect" });
    if (verdict.kind === "incorrect") expect(verdict.feedback.join(" ")).toMatch(/ORDER BY/);
  });

  it("detects an answer that merely prints the expected rows", async () => {
    const verdict = await evaluator.evaluate(
      baseChapter,
      hardcodedQueryFor({ columns: ["nombre"], rows: [["Beto"], ["Carla"]] }),
    );
    expect(verdict).toMatchObject({ kind: "hardcoded" });
  });

  it("grants the technique bonus only when the pattern is used", async () => {
    const chapter: Chapter = { ...baseChapter, bonus: { label: "usa ORDER BY ... ASC", pattern: /\bASC\b/i } };
    const withBonus = await evaluator.evaluate(chapter, "SELECT nombre FROM personas WHERE edad > 40 ORDER BY edad ASC");
    const without = await evaluator.evaluate(chapter, baseChapter.solution);
    expect(withBonus).toMatchObject({ kind: "correct", techniqueBonus: true });
    expect(without).toMatchObject({ kind: "correct", techniqueBonus: false });
  });

  it("never lets one submission alter the data seen by the next", async () => {
    await evaluator.evaluate(baseChapter, "SELECT 1");
    expect(await evaluator.evaluate(baseChapter, baseChapter.solution)).toMatchObject({ kind: "correct" });
  });
});
