import { describe, expect, it } from "vitest";
import { compareResults, type TabularResult } from "./resultComparison";

const table = (rows: TabularResult["rows"], columns = ["a", "b"]): TabularResult => ({ columns, rows });

describe("compareResults", () => {
  it("matches identical results", () => {
    const result = table([[1, "x"], [2, "y"]]);
    expect(compareResults(result, result, { ordered: false }).match).toBe(true);
  });

  it("ignores column names", () => {
    const actual = table([[1, "x"]], ["foo", "bar"]);
    const expected = table([[1, "x"]], ["a", "b"]);
    expect(compareResults(actual, expected, { ordered: false }).match).toBe(true);
  });

  it("ignores row order unless ordering matters", () => {
    const actual = table([[2, "y"], [1, "x"]]);
    const expected = table([[1, "x"], [2, "y"]]);
    expect(compareResults(actual, expected, { ordered: false }).match).toBe(true);
    expect(compareResults(actual, expected, { ordered: true }).match).toBe(false);
  });

  it("tolerates floating point noise", () => {
    const actual = table([[34.99996, "x"]]);
    const expected = table([[35, "x"]]);
    expect(compareResults(actual, expected, { ordered: false }).match).toBe(true);
  });

  it("treats null as equal to null and different from zero or empty text", () => {
    expect(compareResults(table([[null, "x"]]), table([[null, "x"]]), { ordered: false }).match).toBe(true);
    expect(compareResults(table([[null, "x"]]), table([[0, "x"]]), { ordered: false }).match).toBe(false);
    expect(compareResults(table([[null, "x"]]), table([["", "x"]]), { ordered: false }).match).toBe(false);
  });

  it("is case sensitive for text", () => {
    expect(compareResults(table([[1, "X"]]), table([[1, "x"]]), { ordered: false }).match).toBe(false);
  });

  it("does not equate the number 1 with the text '1'", () => {
    expect(compareResults(table([["1", "x"]]), table([[1, "x"]]), { ordered: false }).match).toBe(false);
  });

  it("counts duplicate rows", () => {
    const actual = table([[1, "x"], [1, "x"]]);
    const expected = table([[1, "x"]]);
    expect(compareResults(actual, expected, { ordered: false }).match).toBe(false);
  });

  describe("diagnostics", () => {
    it("reports a wrong number of columns", () => {
      const verdict = compareResults(table([[1]], ["a"]), table([[1, "x"]]), { ordered: false });
      expect(verdict).toMatchObject({ match: false, problem: "columns" });
    });

    it("reports missing rows without revealing them", () => {
      const verdict = compareResults(table([[1, "x"]]), table([[1, "x"], [2, "y"]]), { ordered: false });
      expect(verdict).toMatchObject({ match: false, problem: "rows", missing: 1, extra: 0 });
      expect(JSON.stringify(verdict)).not.toContain("y");
    });

    it("reports extra rows", () => {
      const verdict = compareResults(table([[1, "x"], [3, "z"]]), table([[1, "x"]]), { ordered: false });
      expect(verdict).toMatchObject({ match: false, problem: "rows", missing: 0, extra: 1 });
    });

    it("reports a pure ordering problem", () => {
      const verdict = compareResults(table([[2, "y"], [1, "x"]]), table([[1, "x"], [2, "y"]]), { ordered: true });
      expect(verdict).toMatchObject({ match: false, problem: "order" });
    });
  });
});
