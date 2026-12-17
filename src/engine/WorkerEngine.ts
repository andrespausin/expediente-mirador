import type { QueryOutcome, SessionOptions, SqlEngine, SqlSession } from "./SqlEngine";
import type { WorkerRequest, WorkerResponse } from "./sqlWorker";

const DEFAULT_TIMEOUT_MS = 4000;
const TIMEOUT_MESSAGE =
  "La consulta tardó demasiado y se canceló. Suele pasar al unir tablas sin condición ON (producto cartesiano): revisa tus JOIN.";

type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void };
type RequestBody = WorkerRequest extends infer R ? (R extends WorkerRequest ? Omit<R, "id"> : never) : never;

/**
 * Runs SQLite inside a Web Worker so a runaway query can be killed without freezing the page.
 * Sessions are rebuilt from their opening recipe after a kill.
 */
export class WorkerEngine implements SqlEngine {
  private worker: Worker;
  private nextRequestId = 1;
  private nextSessionId = 1;
  private readonly pending = new Map<number, Pending>();
  private readonly recipes = new Map<number, SessionOptions>();

  constructor(
    private readonly createWorker: () => Worker,
    private readonly timeoutMs = DEFAULT_TIMEOUT_MS,
  ) {
    this.worker = this.spawn();
  }

  async openSession(options: SessionOptions = {}): Promise<SqlSession> {
    const sessionId = this.nextSessionId++;
    await this.send({ type: "open", sessionId, options });
    this.recipes.set(sessionId, options);
    return {
      run: (sql) => this.run(sessionId, sql),
      snapshot: () => this.send({ type: "snapshot", sessionId }) as Promise<Uint8Array>,
      dispose: () => {
        this.recipes.delete(sessionId);
        void this.send({ type: "dispose", sessionId }).catch(() => undefined);
      },
    };
  }

  private async run(sessionId: number, sql: string): Promise<QueryOutcome> {
    try {
      return (await this.send({ type: "run", sessionId, sql }, this.timeoutMs)) as QueryOutcome;
    } catch (error) {
      if (error instanceof TimeoutError) {
        await this.restart();
        return { ok: false, error: TIMEOUT_MESSAGE };
      }
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  private send(body: RequestBody, timeoutMs?: number): Promise<unknown> {
    const id = this.nextRequestId++;
    return new Promise((resolve, reject) => {
      const timer =
        timeoutMs === undefined
          ? undefined
          : setTimeout(() => {
              this.pending.delete(id);
              reject(new TimeoutError());
            }, timeoutMs);
      this.pending.set(id, {
        resolve: (value) => (clearTimeout(timer), resolve(value)),
        reject: (error) => (clearTimeout(timer), reject(error)),
      });
      this.worker.postMessage({ ...body, id });
    });
  }

  private spawn(): Worker {
    const worker = this.createWorker();
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const waiting = this.pending.get(event.data.id);
      if (!waiting) return;
      this.pending.delete(event.data.id);
      if ("failure" in event.data) waiting.reject(new Error(event.data.failure));
      else waiting.resolve(event.data.payload);
    };
    return worker;
  }

  private async restart(): Promise<void> {
    this.worker.terminate();
    for (const waiting of this.pending.values()) waiting.reject(new Error("El motor SQL se reinició."));
    this.pending.clear();
    this.worker = this.spawn();
    for (const [sessionId, options] of this.recipes) await this.send({ type: "open", sessionId, options });
  }
}

class TimeoutError extends Error {}
