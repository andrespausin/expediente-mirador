import type { SqlValue, TabularResult } from "../domain/resultComparison";
import type { SqlSession } from "../engine/SqlEngine";

export interface ColumnInfo {
  name: string;
  type: string;
  notNull: boolean;
  primaryKey: boolean;
}

export interface ForeignKeyInfo {
  column: string;
  refTable: string;
  refColumn: string;
  onDelete: string;
}

export interface TableInfo {
  name: string;
  columns: ColumnInfo[];
  primaryKey: string[];
  foreignKeys: ForeignKeyInfo[];
  /** UNIQUE constraints and unique indexes; the primary key is reported separately. */
  uniqueKeys: string[][];
}

type Row = Record<string, SqlValue>;

const quoteIdentifier = (name: string): string => `"${name.replaceAll('"', '""')}"`;

function toObjects(result: TabularResult): Row[] {
  return result.rows.map((row) => Object.fromEntries(result.columns.map((column, index) => [column, row[index]])));
}

async function query(session: SqlSession, sql: string): Promise<Row[]> {
  const outcome = await session.run(sql);
  if (!outcome.ok) throw new Error(outcome.error);
  return toObjects(outcome.result);
}

async function inspectColumns(session: SqlSession, table: string) {
  const rows = await query(session, `PRAGMA table_info(${quoteIdentifier(table)})`);
  const columns: ColumnInfo[] = rows.map((row) => ({
    name: String(row.name),
    type: String(row.type).toUpperCase(),
    notNull: row.notnull === 1,
    primaryKey: Number(row.pk) > 0,
  }));
  const primaryKey = rows
    .filter((row) => Number(row.pk) > 0)
    .sort((a, b) => Number(a.pk) - Number(b.pk))
    .map((row) => String(row.name));
  return { columns, primaryKey };
}

async function inspectForeignKeys(session: SqlSession, table: string): Promise<ForeignKeyInfo[]> {
  const rows = await query(session, `PRAGMA foreign_key_list(${quoteIdentifier(table)})`);
  return rows.map((row) => ({
    column: String(row.from),
    refTable: String(row.table),
    refColumn: String(row.to),
    onDelete: String(row.on_delete).toUpperCase(),
  }));
}

async function inspectUniqueKeys(session: SqlSession, table: string): Promise<string[][]> {
  const indexes = await query(session, `PRAGMA index_list(${quoteIdentifier(table)})`);
  const unique = indexes.filter((index) => index.unique === 1 && index.origin !== "pk");
  const keys: string[][] = [];
  for (const index of unique) {
    const columns = await query(session, `PRAGMA index_info(${quoteIdentifier(String(index.name))})`);
    keys.push(columns.sort((a, b) => Number(a.seqno) - Number(b.seqno)).map((column) => String(column.name)));
  }
  return keys.sort((a, b) => a.join(",").localeCompare(b.join(",")));
}

export async function inspectSchema(session: SqlSession): Promise<TableInfo[]> {
  const names = await query(
    session,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  );
  const tables: TableInfo[] = [];
  for (const { name } of names) {
    const table = String(name);
    const { columns, primaryKey } = await inspectColumns(session, table);
    tables.push({
      name: table,
      columns,
      primaryKey,
      foreignKeys: await inspectForeignKeys(session, table),
      uniqueKeys: await inspectUniqueKeys(session, table),
    });
  }
  return tables;
}
