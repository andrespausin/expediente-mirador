import { beforeAll, describe, expect, it } from "vitest";
import { MODELING_LEVELS } from "../src/content/modelingLevels";
import { SqlJsEngine } from "../src/engine/SqlJsEngine";
import { ModelingEvaluator } from "../src/game/modelingEvaluator";

let evaluator: ModelingEvaluator;
beforeAll(async () => {
  evaluator = new ModelingEvaluator(await SqlJsEngine.create());
});

const level = (number: number) => MODELING_LEVELS[number - 1];

describe("modeling academy", () => {
  it("has five numbered levels with unique ids", () => {
    expect(MODELING_LEVELS.map((l) => l.number)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(MODELING_LEVELS.map((l) => l.id)).size).toBe(5);
  });
});

describe.each(MODELING_LEVELS)("level $number: $title", (current) => {
  it("is solved by its reference solution", async () => {
    const report = await evaluator.evaluate(current, current.referenceSolution);
    const failures = report.checks.filter((c) => !c.passed).map((c) => `${c.label}: ${c.detail}`);
    expect(report.error).toBeUndefined();
    expect(failures).toEqual([]);
    expect(report.passed).toBe(true);
  });

  it("is not solved by doing nothing useful", async () => {
    const report = await evaluator.evaluate(current, "CREATE TABLE irrelevante (id INTEGER PRIMARY KEY);");
    expect(report.passed).toBe(false);
  });

  it("is not solved by the untouched starter", async () => {
    const report = await evaluator.evaluate(current, current.starter);
    expect(report.passed).toBe(false);
  });
});

describe("what each level really teaches", () => {
  it("level 2 notices a missing foreign key", async () => {
    const withoutFk = level(2).referenceSolution.replace(/ REFERENCES casos\(id\)/, "");
    const report = await evaluator.evaluate(level(2), withoutFk);
    const failed = report.checks.filter((c) => !c.passed).map((c) => c.label);
    expect(failed.some((label) => label.includes("referencia"))).toBe(true);
  });

  it("level 3 requires a composite primary key on the junction table", async () => {
    const singleKey = level(3).referenceSolution.replace(/PRIMARY KEY \(detective_id, caso_id\)/, "UNIQUE (detective_id)");
    expect((await evaluator.evaluate(level(3), singleKey)).passed).toBe(false);
  });

  it("level 4 rejects a migration that forgets to copy the reports", async () => {
    const lazy = level(4).referenceSolution.split("INSERT INTO informes")[0];
    const report = await evaluator.evaluate(level(4), lazy);
    expect(report.passed).toBe(false);
  });

  it("level 5 rejects a design without ON DELETE CASCADE", async () => {
    const noCascade = level(5).referenceSolution.replace(" ON DELETE CASCADE", "");
    const report = await evaluator.evaluate(level(5), noCascade);
    expect(report.passed).toBe(false);
  });
});
