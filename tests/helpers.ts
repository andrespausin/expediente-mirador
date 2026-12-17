import type { SqlValue, TabularResult } from "../src/domain/resultComparison";

const literal = (value: SqlValue): string => {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return `'${value.replaceAll("'", "''")}'`;
  throw new Error("blobs are not supported in probes");
};

/** Builds the laziest possible "answer": a query that just prints the expected rows. */
export function hardcodedQueryFor(expected: TabularResult): string {
  if (expected.rows.length === 0) return "SELECT 1 WHERE 0";
  const rows = expected.rows.map((row) => `(${row.map(literal).join(", ")})`).join(", ");
  return `SELECT * FROM (VALUES ${rows})`;
}
