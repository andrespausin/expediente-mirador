import type { SqlValue } from "../domain/resultComparison";
import type { LessonBlock } from "./chapter";

export type ModelingCheck =
  | { kind: "table"; table: string }
  | { kind: "column"; table: string; column: string; type?: "INTEGER" | "TEXT" | "REAL"; notNull?: boolean }
  | { kind: "primaryKey"; table: string; columns: string[] }
  | { kind: "foreignKey"; table: string; column: string; refTable: string; refColumn: string; onDelete?: "CASCADE" | "SET NULL" | "RESTRICT" }
  | { kind: "unique"; table: string; columns: string[] }
  | { kind: "query"; description: string; sql: string; expect: SqlValue[][] }
  | { kind: "behavior"; description: string; script: string; expect: "succeeds" | "fails" };

export interface ModelingLevel {
  id: string;
  number: number;
  title: string;
  concept: string;
  lesson: LessonBlock[];
  mission: string;
  /** Pre-filled editor content for the player. */
  starter: string;
  /** Tables and data that exist before the player writes anything. */
  setupSql: string;
  checks: ModelingCheck[];
  /** A script that must satisfy every check; keeps the level honest. */
  referenceSolution: string;
  hints: readonly [string, string, string];
  debrief: string;
}
