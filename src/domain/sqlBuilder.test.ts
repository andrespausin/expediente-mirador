import { describe, expect, it } from "vitest";
import { backspaceToken, insertChip, type Vocabulary } from "./sqlBuilder";

const vocab: Vocabulary = { identifiers: new Set(["personas", "accesos", "nombre", "apellido", "rol", "id"]) };

const build = (chips: string[]): string => {
  let value = "";
  let caret = 0;
  for (const chip of chips) {
    const edit = insertChip(value, caret, caret, chip, vocab);
    value = edit.value;
    caret = edit.caret;
  }
  return value;
};

describe("insertChip", () => {
  it("separates words with single spaces", () => {
    expect(build(["SELECT", "nombre", "FROM", "personas"])).toBe("SELECT nombre FROM personas ");
  });

  it("adds a comma between consecutive attributes", () => {
    expect(build(["SELECT", "nombre", "apellido", "rol", "FROM", "personas"])).toBe("SELECT nombre, apellido, rol FROM personas ");
  });

  it("adds a comma between consecutive tables", () => {
    expect(build(["SELECT", "*", "FROM", "personas", "accesos"])).toBe("SELECT * FROM personas, accesos ");
  });

  it("does not add a comma after a keyword or an operator", () => {
    expect(build(["WHERE", "rol", "=", "nombre"])).toBe("WHERE rol = nombre ");
  });

  it("adds a comma after ASC/DESC and after a closing parenthesis before a new attribute", () => {
    expect(build(["ORDER BY", "apellido", "DESC", "nombre"])).toBe("ORDER BY apellido DESC, nombre ");
    expect(build(["SELECT", "COUNT(*)", "rol"])).toBe("SELECT COUNT(*), rol ");
  });

  it("attaches punctuation without a leading space", () => {
    expect(build(["SELECT", "nombre", ",", "rol"])).toBe("SELECT nombre, rol ");
  });

  it("puts the caret inside empty parentheses", () => {
    const edit = insertChip("SELECT ", 7, 7, "()", vocab);
    expect(edit.value).toBe("SELECT ()");
    expect(edit.caret).toBe(8);
  });

  it("puts the caret inside function-call chips", () => {
    const edit = insertChip("SELECT ", 7, 7, "SUM()", vocab);
    expect(edit.value).toBe("SELECT SUM()");
    expect(edit.caret).toBe(11);
  });

  it("inserts at the caret, not at the end", () => {
    const edit = insertChip("SELECT  FROM personas", 7, 7, "nombre", vocab);
    expect(edit.value.startsWith("SELECT nombre")).toBe(true);
    expect(edit.value.endsWith("FROM personas")).toBe(true);
  });

  it("replaces the selection", () => {
    expect(insertChip("SELECT xxx", 7, 10, "nombre", vocab).value).toBe("SELECT nombre ");
  });
});

describe("backspaceToken", () => {
  it("removes the last word and the space before the caret", () => {
    const edit = backspaceToken("SELECT nombre ", 14, 14);
    expect(edit.value).toBe("SELECT ");
    expect(edit.caret).toBe(7);
  });

  it("removes a trailing comma as one token", () => {
    expect(backspaceToken("SELECT nombre, ", 15, 15).value).toBe("SELECT nombre");
  });

  it("removes the selection when there is one", () => {
    expect(backspaceToken("SELECT nombre", 7, 13).value).toBe("SELECT ");
  });

  it("does nothing on an empty text", () => {
    expect(backspaceToken("", 0, 0)).toEqual({ value: "", caret: 0 });
  });
});
