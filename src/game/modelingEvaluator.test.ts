import { beforeAll, describe, expect, it } from "vitest";
import { SqlJsEngine } from "../engine/SqlJsEngine";
import { ModelingEvaluator } from "./modelingEvaluator";
import type { ModelingLevel } from "./modelingLevel";

const level: ModelingLevel = {
  id: "fixture",
  number: 1,
  title: "Casos y pruebas",
  concept: "FK",
  lesson: [],
  mission: "",
  starter: "",
  setupSql: "CREATE TABLE casos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL); INSERT INTO casos VALUES (1, 'Mirador');",
  checks: [
    { kind: "table", table: "pruebas" },
    { kind: "column", table: "pruebas", column: "descripcion", type: "TEXT", notNull: true },
    { kind: "primaryKey", table: "pruebas", columns: ["id"] },
    { kind: "foreignKey", table: "pruebas", column: "caso_id", refTable: "casos", refColumn: "id" },
    { kind: "unique", table: "pruebas", columns: ["codigo"] },
    { kind: "query", description: "El caso 1 sigue ahí", sql: "SELECT COUNT(*) FROM casos", expect: [[1]] },
    { kind: "behavior", description: "Una prueba de un caso inexistente se rechaza", script: "INSERT INTO pruebas (caso_id, descripcion, codigo) VALUES (99, 'x', 'A')", expect: "fails" },
    { kind: "behavior", description: "Una prueba válida se acepta", script: "INSERT INTO pruebas (caso_id, descripcion, codigo) VALUES (1, 'x', 'A')", expect: "succeeds" },
  ],
  hints: ["a", "b", "c"],
  referenceSolution: `CREATE TABLE pruebas (
    id INTEGER PRIMARY KEY,
    caso_id INTEGER NOT NULL REFERENCES casos(id),
    descripcion TEXT NOT NULL,
    codigo TEXT UNIQUE
  );`,
  debrief: "",
};

let evaluator: ModelingEvaluator;
beforeAll(async () => {
  evaluator = new ModelingEvaluator(await SqlJsEngine.create());
});

describe("ModelingEvaluator", () => {
  it("passes the reference solution with every check green", async () => {
    const report = await evaluator.evaluate(level, level.referenceSolution);
    expect(report.error).toBeUndefined();
    expect(report.checks.every((c) => c.passed)).toBe(true);
    expect(report.passed).toBe(true);
  });

  it("refuses scripts that try to leave the sandbox", async () => {
    const report = await evaluator.evaluate(level, "ATTACH DATABASE 'x' AS y");
    expect(report.passed).toBe(false);
    expect(report.error).toMatch(/CREATE/);
  });

  it("reports SQL errors from the script", async () => {
    const report = await evaluator.evaluate(level, "CREATE TABLE pruebas (id INTEGER PRIMARY KEY,");
    expect(report.passed).toBe(false);
    expect(report.error).toBeDefined();
  });

  it("marks only the failing checks when the design is incomplete", async () => {
    const weak = "CREATE TABLE pruebas (id INTEGER PRIMARY KEY, caso_id INTEGER, descripcion TEXT, codigo TEXT);";
    const report = await evaluator.evaluate(level, weak);
    const failed = report.checks.filter((c) => !c.passed).map((c) => c.label);
    expect(report.passed).toBe(false);
    expect(failed.length).toBeGreaterThanOrEqual(3);
    expect(report.checks[0].passed).toBe(true); // the table exists
  });

  it("fails a column check on a wrong type", async () => {
    const wrongType = level.referenceSolution.replace("descripcion TEXT NOT NULL", "descripcion INTEGER NOT NULL");
    const report = await evaluator.evaluate(level, wrongType);
    expect(report.checks[1].passed).toBe(false);
    expect(report.checks[1].detail).toMatch(/TEXT/);
  });

  it("runs behaviour checks on isolated copies so they never interfere", async () => {
    const first = await evaluator.evaluate(level, level.referenceSolution);
    const second = await evaluator.evaluate(level, level.referenceSolution);
    expect(first.passed && second.passed).toBe(true);
  });
});
