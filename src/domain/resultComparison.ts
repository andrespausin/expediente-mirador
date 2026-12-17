export type SqlValue = number | string | null | Uint8Array;

export interface TabularResult {
  columns: string[];
  rows: SqlValue[][];
}

export type Comparison =
  | { match: true }
  | { match: false; problem: "columns"; expected: number; actual: number }
  | { match: false; problem: "rows"; missing: number; extra: number }
  | { match: false; problem: "order" };

const DECIMALS = 2;

function canonicalValue(value: SqlValue): string {
  if (value === null) return "n:null";
  if (typeof value === "number") return `num:${value.toFixed(DECIMALS)}`;
  if (typeof value === "string") return `txt:${value}`;
  return `blob:${Array.from(value).join(",")}`;
}

const canonicalRow = (row: SqlValue[]): string => JSON.stringify(row.map(canonicalValue));

function countOccurrences(rows: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row, (counts.get(row) ?? 0) + 1);
  return counts;
}

function surplus(left: Map<string, number>, right: Map<string, number>): number {
  let total = 0;
  for (const [row, count] of left) total += Math.max(0, count - (right.get(row) ?? 0));
  return total;
}

export function compareResults(
  actual: TabularResult,
  expected: TabularResult,
  options: { ordered: boolean },
): Comparison {
  if (actual.columns.length !== expected.columns.length) {
    return { match: false, problem: "columns", expected: expected.columns.length, actual: actual.columns.length };
  }

  const actualRows = actual.rows.map(canonicalRow);
  const expectedRows = expected.rows.map(canonicalRow);
  const actualCounts = countOccurrences(actualRows);
  const expectedCounts = countOccurrences(expectedRows);

  const missing = surplus(expectedCounts, actualCounts);
  const extra = surplus(actualCounts, expectedCounts);
  if (missing > 0 || extra > 0) return { match: false, problem: "rows", missing, extra };

  if (options.ordered && actualRows.some((row, position) => row !== expectedRows[position])) {
    return { match: false, problem: "order" };
  }
  return { match: true };
}
