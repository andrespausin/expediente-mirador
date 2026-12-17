import type { TabularResult } from "../domain/resultComparison";

export type QueryOutcome =
  | { ok: true; result: TabularResult; truncated: boolean; elapsedMs: number }
  | { ok: false; error: string };

export interface SessionOptions {
  /** Start from a previously exported database. */
  bytes?: Uint8Array;
  /** SQL executed once while opening (schema and seed data). */
  script?: string;
  /** Reject every write after opening. */
  readOnly?: boolean;
}

export interface SqlSession {
  /** Never throws: SQL problems come back as `{ ok: false }`. */
  run(sql: string): Promise<QueryOutcome>;
  snapshot(): Promise<Uint8Array>;
  dispose(): void;
}

export interface SqlEngine {
  openSession(options?: SessionOptions): Promise<SqlSession>;
}

export const MAX_RESULT_ROWS = 5000;
