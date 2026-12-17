import { checkSandboxScript } from "../domain/queryGuard";
import { compareResults } from "../domain/resultComparison";
import type { SqlEngine, SqlSession } from "../engine/SqlEngine";
import type { ModelingCheck, ModelingLevel } from "./modelingLevel";
import { inspectSchema, type TableInfo } from "./schemaInspector";

export interface CheckReport {
  label: string;
  passed: boolean;
  detail?: string;
}

export interface ModelingReport {
  passed: boolean;
  error?: string;
  checks: CheckReport[];
}

type Finding = { passed: true } | { passed: false; detail: string };

const PASSED: Finding = { passed: true };
const failed = (detail: string): Finding => ({ passed: false, detail });
const sameColumns = (a: string[], b: string[]): boolean => [...a].sort().join(",") === [...b].sort().join(",");

export function describeCheck(check: ModelingCheck): string {
  switch (check.kind) {
    case "table":
      return `Existe la tabla «${check.table}»`;
    case "column": {
      const traits = [check.type, check.notNull ? "NOT NULL" : ""].filter(Boolean).join(" ");
      return `${check.table}.${check.column}${traits ? ` es ${traits}` : " existe"}`;
    }
    case "primaryKey":
      return `${check.table} tiene clave primaria (${check.columns.join(", ")})`;
    case "foreignKey": {
      const action = check.onDelete ? ` con ON DELETE ${check.onDelete}` : "";
      return `${check.table}.${check.column} referencia a ${check.refTable}(${check.refColumn})${action}`;
    }
    case "unique":
      return `${check.table}(${check.columns.join(", ")}) es único`;
    case "query":
    case "behavior":
      return check.description;
  }
}

export class ModelingEvaluator {
  constructor(private readonly engine: SqlEngine) {}

  async evaluate(level: ModelingLevel, script: string): Promise<ModelingReport> {
    const guard = checkSandboxScript(script);
    if (!guard.allowed) return { passed: false, error: guard.reason, checks: [] };

    const session = await this.engine.openSession({ script: level.setupSql });
    try {
      const outcome = await session.run(script);
      if (!outcome.ok) return { passed: false, error: outcome.error, checks: [] };

      const schema = await inspectSchema(session);
      const checks: CheckReport[] = [];
      for (const check of level.checks) {
        const finding = await this.runCheck(check, schema, session);
        checks.push({ label: describeCheck(check), ...finding });
      }
      return { passed: checks.every((c) => c.passed), checks };
    } finally {
      session.dispose();
    }
  }

  private async runCheck(check: ModelingCheck, schema: TableInfo[], session: SqlSession): Promise<Finding> {
    if (check.kind === "behavior") return this.runBehavior(check, session);
    if (check.kind === "query") return this.runQuery(check, session);
    return checkStructure(check, schema);
  }

  private async runBehavior(
    check: Extract<ModelingCheck, { kind: "behavior" }>,
    session: SqlSession,
  ): Promise<Finding> {
    const copy = await this.engine.openSession({ bytes: await session.snapshot() });
    try {
      const outcome = await copy.run(check.script);
      if (check.expect === "fails") return outcome.ok ? failed("Esa operación debería haber sido rechazada y se aceptó.") : PASSED;
      return outcome.ok ? PASSED : failed(`Debería funcionar, pero falla: ${outcome.error}`);
    } finally {
      copy.dispose();
    }
  }

  private async runQuery(check: Extract<ModelingCheck, { kind: "query" }>, session: SqlSession): Promise<Finding> {
    const outcome = await session.run(check.sql);
    if (!outcome.ok) return failed(outcome.error);
    const expected = { columns: outcome.result.columns, rows: check.expect };
    return compareResults(outcome.result, expected, { ordered: false }).match
      ? PASSED
      : failed("El contenido de las tablas no es el esperado.");
  }
}

function checkStructure(check: Exclude<ModelingCheck, { kind: "behavior" | "query" }>, schema: TableInfo[]): Finding {
  const table = schema.find((t) => t.name === check.table);
  if (!table) return failed(`No encuentro la tabla «${check.table}».`);

  switch (check.kind) {
    case "table":
      return PASSED;
    case "column":
      return checkColumn(check, table);
    case "primaryKey":
      return sameColumns(table.primaryKey, check.columns)
        ? PASSED
        : failed(`La clave primaria actual es (${table.primaryKey.join(", ") || "ninguna"}).`);
    case "foreignKey": {
      const found = table.foreignKeys.find((fk) => fk.column === check.column);
      if (!found) return failed(`«${check.column}» no es una clave foránea todavía.`);
      if (found.refTable !== check.refTable || found.refColumn.toLowerCase() !== check.refColumn.toLowerCase()) {
        return failed(`Apunta a ${found.refTable}(${found.refColumn}) y debería apuntar a ${check.refTable}(${check.refColumn}).`);
      }
      return !check.onDelete || found.onDelete === check.onDelete ? PASSED : failed(`ON DELETE actual: ${found.onDelete}.`);
    }
    case "unique":
      return table.uniqueKeys.some((key) => sameColumns(key, check.columns)) || sameColumns(table.primaryKey, check.columns)
        ? PASSED
        : failed("Falta la restricción UNIQUE.");
  }
}

function checkColumn(check: Extract<ModelingCheck, { kind: "column" }>, table: TableInfo): Finding {
  const column = table.columns.find((c) => c.name === check.column);
  if (!column) return failed(`No encuentro la columna «${check.column}» en ${check.table}.`);
  if (check.type && column.type !== check.type) return failed(`Su tipo es ${column.type || "indefinido"} y debería ser ${check.type}.`);
  if (check.notNull && !column.notNull && !column.primaryKey) return failed("Debería ser NOT NULL.");
  return PASSED;
}
