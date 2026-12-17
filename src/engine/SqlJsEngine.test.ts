import { beforeAll, describe, expect, it } from "vitest";
import { SqlJsEngine } from "./SqlJsEngine";

let engine: SqlJsEngine;

beforeAll(async () => {
  engine = await SqlJsEngine.create();
});

const SCRIPT = `
  CREATE TABLE padres (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL);
  CREATE TABLE hijos (id INTEGER PRIMARY KEY, padre_id INTEGER NOT NULL REFERENCES padres(id));
  INSERT INTO padres VALUES (1, 'Ana'), (2, 'Beto');
`;

describe("SqlJsEngine sessions", () => {
  it("returns columns and rows for a SELECT", async () => {
    const session = await engine.openSession({ script: SCRIPT });
    const outcome = await session.run("SELECT id, nombre FROM padres ORDER BY id");
    expect(outcome).toMatchObject({
      ok: true,
      result: { columns: ["id", "nombre"], rows: [[1, "Ana"], [2, "Beto"]] },
      truncated: false,
    });
  });

  it("returns the result of the last statement of a script", async () => {
    const session = await engine.openSession({ script: SCRIPT });
    const outcome = await session.run("SELECT 1; SELECT nombre FROM padres WHERE id = 2");
    expect(outcome).toMatchObject({ ok: true, result: { rows: [["Beto"]] } });
  });

  it("reports DDL as an empty successful result", async () => {
    const session = await engine.openSession();
    const outcome = await session.run("CREATE TABLE t (id INTEGER)");
    expect(outcome).toMatchObject({ ok: true, result: { columns: [], rows: [] } });
  });

  it("returns a friendly error instead of throwing", async () => {
    const session = await engine.openSession({ script: SCRIPT });
    const outcome = await session.run("SELECT * FROM fantasmas");
    expect(outcome).toMatchObject({ ok: false });
    if (!outcome.ok) expect(outcome.error).toMatch(/fantasmas/);
  });

  it("blocks writes on a read-only session", async () => {
    const session = await engine.openSession({ script: SCRIPT, readOnly: true });
    const outcome = await session.run("DELETE FROM padres");
    expect(outcome.ok).toBe(false);
    const count = await session.run("SELECT COUNT(*) FROM padres");
    expect(count).toMatchObject({ ok: true, result: { rows: [[2]] } });
  });

  it("enforces foreign keys, even after taking a snapshot", async () => {
    const session = await engine.openSession({ script: SCRIPT });
    await session.snapshot();
    const outcome = await session.run("INSERT INTO hijos VALUES (1, 99)");
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.error).toMatch(/clave foránea/i);
  });

  it("can reopen a snapshot with its data", async () => {
    const original = await engine.openSession({ script: SCRIPT });
    const copy = await engine.openSession({ bytes: await original.snapshot() });
    const outcome = await copy.run("SELECT COUNT(*) FROM padres");
    expect(outcome).toMatchObject({ ok: true, result: { rows: [[2]] } });
  });

  it("keeps sessions isolated from one another", async () => {
    const first = await engine.openSession({ script: SCRIPT });
    const second = await engine.openSession({ bytes: await first.snapshot() });
    await second.run("DELETE FROM padres");
    const outcome = await first.run("SELECT COUNT(*) FROM padres");
    expect(outcome).toMatchObject({ ok: true, result: { rows: [[2]] } });
  });

  it("caps the number of returned rows", async () => {
    const session = await engine.openSession();
    const outcome = await session.run(
      "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 100000) SELECT x FROM n",
    );
    expect(outcome).toMatchObject({ ok: true, truncated: true });
    if (outcome.ok) expect(outcome.result.rows.length).toBe(5000);
  });
});
