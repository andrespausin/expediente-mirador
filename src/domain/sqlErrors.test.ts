import { describe, expect, it } from "vitest";
import { explainSqlError } from "./sqlErrors";

describe("explainSqlError", () => {
  it.each([
    ["no such table: sospechosos", /tabla «sospechosos»/],
    ["no such column: nombre_completo", /columna «nombre_completo»/],
    ["ambiguous column name: id", /«id».*ambigu/i],
    ['near "FORM": syntax error', /sintaxis.*«FORM»/i],
    ["UNIQUE constraint failed: detectives.placa", /duplicado.*detectives\.placa/i],
    ["NOT NULL constraint failed: pruebas.descripcion", /obligatorio.*pruebas\.descripcion/i],
    ["FOREIGN KEY constraint failed", /clave foránea/i],
    ["CHECK constraint failed: peso_gramos > 0", /regla CHECK/i],
    ["incomplete input", /incompleta/i],
  ])("translates %j", (message, expected) => {
    expect(explainSqlError(message)).toMatch(expected);
  });

  it("keeps unknown messages readable", () => {
    expect(explainSqlError("something odd")).toBe("SQLite dice: something odd");
  });
});
