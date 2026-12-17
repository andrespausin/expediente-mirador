import initSqlJs, { type Database, type SqlJsStatic, type SqlValue } from "sql.js";
import type { TabularResult } from "../domain/resultComparison";
import { explainSqlError } from "../domain/sqlErrors";
import {
  MAX_RESULT_ROWS,
  type QueryOutcome,
  type SessionOptions,
  type SqlEngine,
  type SqlSession,
} from "./SqlEngine";

const EMPTY_RESULT: TabularResult = { columns: [], rows: [] };

class SqlJsSession implements SqlSession {
  constructor(
    private readonly database: Database,
    private readonly readOnly: boolean,
  ) {
    this.applyPragmas();
  }

  async run(sql: string): Promise<QueryOutcome> {
    const startedAt = performance.now();
    try {
      const { result, truncated } = this.execute(sql);
      return { ok: true, result, truncated, elapsedMs: performance.now() - startedAt };
    } catch (error) {
      return { ok: false, error: explainSqlError(errorMessage(error)) };
    }
  }

  async snapshot(): Promise<Uint8Array> {
    const bytes = this.database.export(); // export() resets connection pragmas
    this.applyPragmas();
    return bytes;
  }

  dispose(): void {
    this.database.close();
  }

  private applyPragmas(): void {
    this.database.run("PRAGMA foreign_keys = ON");
    if (this.readOnly) this.database.run("PRAGMA query_only = ON");
  }

  private execute(sql: string): { result: TabularResult; truncated: boolean } {
    let result = EMPTY_RESULT;
    let truncated = false;
    for (const statement of this.database.iterateStatements(sql)) {
      const columns = statement.getColumnNames();
      const rows: SqlValue[][] = [];
      while (statement.step()) {
        if (rows.length === MAX_RESULT_ROWS) {
          truncated = true;
          break;
        }
        rows.push(statement.get());
      }
      if (columns.length > 0) result = { columns, rows };
    }
    return { result, truncated };
  }
}

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class SqlJsEngine implements SqlEngine {
  private constructor(private readonly SQL: SqlJsStatic) {}

  static async create(locateFile?: (file: string) => string): Promise<SqlJsEngine> {
    return new SqlJsEngine(await initSqlJs(locateFile ? { locateFile } : undefined));
  }

  async openSession(options: SessionOptions = {}): Promise<SqlSession> {
    const database = new this.SQL.Database(options.bytes);
    if (options.script) database.exec(options.script);
    return new SqlJsSession(database, options.readOnly ?? false);
  }
}
