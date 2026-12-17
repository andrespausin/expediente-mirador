import { describe, expect, it } from "vitest";
import { suggestNext, type Names } from "./sqlSuggest";

const names: Names = {
  tables: new Set(["personas", "accesos"]),
  columns: new Set(["nombre", "apellido", "rol", "id", "persona_id"]),
};
const at = (before: string) => suggestNext(before, names);

describe("suggestNext", () => {
  it("starts a query with SELECT or WITH", () => {
    expect(at("")).toMatchObject({ keywords: ["SELECT", "WITH"], fields: "none" });
  });

  it("ignores comment lines, such as the title a chapter starts with", () => {
    expect(at("-- La lista de invitados\n")).toMatchObject({ keywords: ["SELECT", "WITH"] });
  });

  it("offers columns right after SELECT and after a comma in the select list", () => {
    expect(at("SELECT ")).toMatchObject({ fields: "columns" });
    expect(at("SELECT ").keywords).toEqual(expect.arrayContaining(["*", "COUNT(*)", "DISTINCT"]));
    expect(at("SELECT nombre, ").fields).toBe("columns");
  });

  it("suggests FROM once a column has been chosen, while still offering more columns", () => {
    const next = at("SELECT nombre ");
    expect(next.keywords).toContain("FROM");
    expect(next.fields).toBe("columns");
  });

  it("offers tables after FROM, JOIN and a comma in the FROM list", () => {
    expect(at("SELECT * FROM ").fields).toBe("tables");
    expect(at("SELECT * FROM personas JOIN ").fields).toBe("tables");
    expect(at("SELECT * FROM personas, ").fields).toBe("tables");
  });

  it("offers the next clauses after a table", () => {
    const next = at("SELECT * FROM personas ");
    expect(next.fields).toBe("none");
    expect(next.keywords).toEqual(expect.arrayContaining(["WHERE", "JOIN", "LEFT JOIN", "ORDER BY", "LIMIT"]));
  });

  it("asks for ON after a joined table, then columns, then '=' and columns", () => {
    expect(at("SELECT * FROM personas JOIN accesos ").keywords).toContain("ON");
    expect(at("SELECT * FROM personas JOIN accesos ON ").fields).toBe("columns");
    expect(at("SELECT * FROM personas JOIN accesos ON id ").keywords).toEqual(["="]);
    expect(at("SELECT * FROM personas JOIN accesos ON id = ").fields).toBe("columns");
  });

  it("offers columns after WHERE and comparison operators after a condition column", () => {
    expect(at("SELECT * FROM personas WHERE ")).toMatchObject({ fields: "columns" });
    expect(at("SELECT * FROM personas WHERE rol ").keywords).toEqual(expect.arrayContaining(["=", "<>", "LIKE", "BETWEEN", "IS NULL"]));
  });

  it("moves on once a condition compares two columns", () => {
    expect(at("SELECT * FROM personas WHERE rol = nombre ").keywords).toEqual(expect.arrayContaining(["AND", "ORDER BY"]));
  });

  it("tells the player a value is needed after an operator", () => {
    const next = at("SELECT * FROM personas WHERE rol = ");
    expect(next.fields).toBe("columns");
    expect(next.hint).toMatch(/valor/i);
  });

  it("continues the condition after a finished text value", () => {
    const next = at("SELECT * FROM personas WHERE rol = 'Chef' ");
    expect(next.keywords).toEqual(expect.arrayContaining(["AND", "OR", "ORDER BY", "LIMIT"]));
    expect(next.fields).toBe("none");
  });

  it("stays quiet while a text value is open", () => {
    expect(at("SELECT * FROM personas WHERE rol = 'Ch")).toMatchObject({ keywords: [], fields: "none" });
  });

  it("handles GROUP BY and ORDER BY", () => {
    expect(at("SELECT rol FROM personas GROUP BY ").fields).toBe("columns");
    expect(at("SELECT rol FROM personas GROUP BY rol ").keywords).toEqual(expect.arrayContaining(["HAVING", "ORDER BY"]));
    expect(at("SELECT rol FROM personas ORDER BY ").fields).toBe("columns");
    expect(at("SELECT rol FROM personas ORDER BY rol ").keywords).toEqual(expect.arrayContaining(["ASC", "DESC", "LIMIT"]));
  });

  it("offers nothing after LIMIT, since a number is needed", () => {
    expect(at("SELECT * FROM personas LIMIT ")).toMatchObject({ fields: "none" });
  });
});
