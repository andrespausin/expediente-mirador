import { beforeAll, describe, expect, it } from "vitest";
import { SqlJsEngine } from "../engine/SqlJsEngine";
import { inspectSchema, type TableInfo } from "./schemaInspector";

let engine: SqlJsEngine;
beforeAll(async () => {
  engine = await SqlJsEngine.create();
});

const SCRIPT = `
  CREATE TABLE casos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL UNIQUE);
  CREATE TABLE pruebas (
    id INTEGER PRIMARY KEY,
    caso_id INTEGER NOT NULL REFERENCES casos(id) ON DELETE CASCADE,
    peso REAL
  );
  CREATE TABLE asignaciones (
    detective_id INTEGER NOT NULL,
    caso_id INTEGER NOT NULL,
    PRIMARY KEY (detective_id, caso_id)
  );
  CREATE UNIQUE INDEX idx_pruebas_unica ON pruebas (caso_id, peso);
`;

const tableNamed = (tables: TableInfo[], name: string): TableInfo => {
  const table = tables.find((t) => t.name === name);
  if (!table) throw new Error(`missing ${name}`);
  return table;
};

describe("inspectSchema", () => {
  it("lists user tables only, sorted by name", async () => {
    const session = await engine.openSession({ script: SCRIPT });
    const tables = await inspectSchema(session);
    expect(tables.map((t) => t.name)).toEqual(["asignaciones", "casos", "pruebas"]);
  });

  it("describes columns with type, nullability and primary key", async () => {
    const tables = await inspectSchema(await engine.openSession({ script: SCRIPT }));
    expect(tableNamed(tables, "casos").columns).toEqual([
      { name: "id", type: "INTEGER", notNull: false, primaryKey: true },
      { name: "titulo", type: "TEXT", notNull: true, primaryKey: false },
    ]);
  });

  it("describes foreign keys with their delete action", async () => {
    const tables = await inspectSchema(await engine.openSession({ script: SCRIPT }));
    expect(tableNamed(tables, "pruebas").foreignKeys).toEqual([
      { column: "caso_id", refTable: "casos", refColumn: "id", onDelete: "CASCADE" },
    ]);
  });

  it("reports composite primary keys in declared order", async () => {
    const tables = await inspectSchema(await engine.openSession({ script: SCRIPT }));
    expect(tableNamed(tables, "asignaciones").primaryKey).toEqual(["detective_id", "caso_id"]);
  });

  it("reports unique constraints and unique indexes, but not the primary key", async () => {
    const tables = await inspectSchema(await engine.openSession({ script: SCRIPT }));
    expect(tableNamed(tables, "casos").uniqueKeys).toEqual([["titulo"]]);
    expect(tableNamed(tables, "pruebas").uniqueKeys).toEqual([["caso_id", "peso"]]);
    expect(tableNamed(tables, "asignaciones").uniqueKeys).toEqual([]);
  });
});
