import { checkInvestigationQuery } from "../domain/queryGuard";
import { compareResults, type Comparison, type TabularResult } from "../domain/resultComparison";
import type { SqlEngine, SqlSession } from "../engine/SqlEngine";
import type { Chapter } from "./chapter";

export type Verdict =
  | { kind: "blocked"; reason: string }
  | { kind: "error"; message: string }
  | { kind: "incorrect"; feedback: string[] }
  | { kind: "hardcoded"; feedback: string[] }
  | { kind: "correct"; techniqueBonus: boolean };

type Evidence = { ok: true; result: TabularResult } | { ok: false; message: string };

const HARDCODED_FEEDBACK = [
  "El resultado coincide aquí, pero cambia si los datos cambian: parece que has escrito los valores a mano.",
  "Un buen detective escribe consultas que siguen funcionando con otros datos. Deduce la respuesta con SQL.",
];

export function describeMismatch(comparison: Comparison): string[] {
  if (comparison.match) return [];
  switch (comparison.problem) {
    case "columns":
      return [`Tu resultado tiene ${comparison.actual} columna(s) y el informe pide ${comparison.expected}.`];
    case "order":
      return ["Las filas son las correctas, pero están en otro orden. Revisa el ORDER BY."];
    case "rows":
      return [
        comparison.missing > 0 ? `Te falta(n) ${comparison.missing} fila(s) del resultado esperado.` : "",
        comparison.extra > 0 ? `Sobra(n) ${comparison.extra} fila(s) que no deberían estar.` : "",
      ].filter(Boolean);
  }
}

export class SubmissionEvaluator {
  private realSession?: SqlSession;
  private readonly twinSessions = new Map<string, SqlSession>();

  constructor(
    private readonly engine: SqlEngine,
    private readonly caseBytes: Uint8Array,
  ) {}

  async evaluate(chapter: Chapter, sql: string): Promise<Verdict> {
    const guard = checkInvestigationQuery(sql);
    if (!guard.allowed) return { kind: "blocked", reason: guard.reason };

    const real = await this.compare(await this.real(), chapter, sql);
    if (real.kind === "error") return real;
    if (real.kind === "incorrect") return real;

    const twin = await this.compare(await this.twin(chapter), chapter, sql);
    if (twin.kind !== "same") return { kind: "hardcoded", feedback: HARDCODED_FEEDBACK };

    return { kind: "correct", techniqueBonus: chapter.bonus?.pattern.test(sql) ?? false };
  }

  private async compare(
    session: SqlSession,
    chapter: Chapter,
    sql: string,
  ): Promise<{ kind: "same" } | { kind: "error"; message: string } | { kind: "incorrect"; feedback: string[] }> {
    const [actual, expected] = [await this.read(session, sql), await this.read(session, chapter.solution)];
    if (!actual.ok) return { kind: "error", message: actual.message };
    if (!expected.ok) throw new Error(`Chapter ${chapter.id} has a broken solution: ${expected.message}`);

    const comparison = compareResults(actual.result, expected.result, { ordered: chapter.ordered });
    return comparison.match ? { kind: "same" } : { kind: "incorrect", feedback: describeMismatch(comparison) };
  }

  private async read(session: SqlSession, sql: string): Promise<Evidence> {
    const outcome = await session.run(sql);
    return outcome.ok ? { ok: true, result: outcome.result } : { ok: false, message: outcome.error };
  }

  private async real(): Promise<SqlSession> {
    this.realSession ??= await this.engine.openSession({ bytes: this.caseBytes, readOnly: true });
    return this.realSession;
  }

  private async twin(chapter: Chapter): Promise<SqlSession> {
    const cached = this.twinSessions.get(chapter.id);
    if (cached) return cached;
    const session = await this.engine.openSession({ bytes: this.caseBytes, script: chapter.variantPatch, readOnly: true });
    this.twinSessions.set(chapter.id, session);
    return session;
  }
}
