import { describe, expect, it } from "vitest";
import { checkInvestigationQuery, checkSandboxScript } from "./queryGuard";

describe("checkInvestigationQuery", () => {
  it.each([
    ["a plain select", "SELECT * FROM personas"],
    ["a trailing semicolon", "SELECT 1;"],
    ["a leading line comment", "-- pista\nSELECT 1"],
    ["a leading block comment", "/* pista */ SELECT 1"],
    ["a common table expression", "WITH t AS (SELECT 1) SELECT * FROM t"],
    ["lowercase keywords", "select 1"],
    ["a semicolon inside a string literal", "SELECT 'a;b'"],
  ])("allows %s", (_label, sql) => {
    expect(checkInvestigationQuery(sql)).toEqual({ allowed: true });
  });

  it("rejects an empty query", () => {
    expect(checkInvestigationQuery("   ")).toMatchObject({ allowed: false });
  });

  it.each([
    "DROP TABLE personas",
    "DELETE FROM personas",
    "UPDATE personas SET nombre = 'x'",
    "INSERT INTO personas VALUES (1)",
    "PRAGMA table_info(personas)",
    "ATTACH DATABASE 'x' AS y",
  ])("rejects the non-read statement %s", (sql) => {
    const verdict = checkInvestigationQuery(sql);
    expect(verdict.allowed).toBe(false);
  });

  it("rejects several statements chained together", () => {
    const verdict = checkInvestigationQuery("SELECT 1; DROP TABLE personas");
    expect(verdict).toMatchObject({ allowed: false });
  });

  it("explains in Spanish why a statement was refused", () => {
    const verdict = checkInvestigationQuery("DELETE FROM personas");
    expect(verdict).toMatchObject({ allowed: false });
    if (!verdict.allowed) expect(verdict.reason).toMatch(/SELECT/);
  });
});

describe("checkSandboxScript", () => {
  it("allows schema and data statements", () => {
    const script = "CREATE TABLE a (id INTEGER PRIMARY KEY); INSERT INTO a VALUES (1); SELECT * FROM a;";
    expect(checkSandboxScript(script)).toEqual({ allowed: true });
  });

  it.each([
    "ATTACH DATABASE 'x' AS y",
    "PRAGMA foreign_keys = OFF",
    "VACUUM INTO 'x'",
    "SELECT load_extension('x')",
  ])("rejects %s", (sql) => {
    expect(checkSandboxScript(sql)).toMatchObject({ allowed: false });
  });

  it("rejects an empty script", () => {
    expect(checkSandboxScript(" ; ")).toMatchObject({ allowed: false });
  });
});
