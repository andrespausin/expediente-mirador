import type { KeyValueStorage } from "../domain/progress";
import type { SaveSlots } from "../domain/saveSlots";
import type { SqlEngine, SqlSession } from "../engine/SqlEngine";
import type { GameStore } from "../game/gameStore";
import type { ModelingEvaluator } from "../game/modelingEvaluator";
import type { TableInfo } from "../game/schemaInspector";
import type { SubmissionEvaluator } from "../game/submissionEvaluator";

export interface Ctx {
  engine: SqlEngine;
  evaluator: SubmissionEvaluator;
  modeling: ModelingEvaluator;
  /** Read-only session over the real case file, used by the console to explore. */
  explore: SqlSession;
  schema: TableInfo[];
  store: GameStore;
  slots: SaveSlots;
  storage: KeyValueStorage;
  go(path: string): void;
}
