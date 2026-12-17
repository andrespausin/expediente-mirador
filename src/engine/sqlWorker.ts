/// <reference lib="webworker" />
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import type { SessionOptions, SqlSession } from "./SqlEngine";
import { SqlJsEngine } from "./SqlJsEngine";

export type WorkerRequest =
  | { id: number; type: "open"; sessionId: number; options: SessionOptions }
  | { id: number; type: "run"; sessionId: number; sql: string }
  | { id: number; type: "snapshot"; sessionId: number }
  | { id: number; type: "dispose"; sessionId: number };

export type WorkerResponse = { id: number; payload: unknown } | { id: number; failure: string };

const enginePromise = SqlJsEngine.create(() => wasmUrl);
const sessions = new Map<number, SqlSession>();

async function handle(request: WorkerRequest): Promise<unknown> {
  const engine = await enginePromise;
  switch (request.type) {
    case "open":
      sessions.set(request.sessionId, await engine.openSession(request.options));
      return null;
    case "run":
      return requireSession(request.sessionId).run(request.sql);
    case "snapshot":
      return requireSession(request.sessionId).snapshot();
    case "dispose":
      sessions.get(request.sessionId)?.dispose();
      sessions.delete(request.sessionId);
      return null;
  }
}

function requireSession(sessionId: number): SqlSession {
  const session = sessions.get(sessionId);
  if (!session) throw new Error(`Unknown session ${sessionId}`);
  return session;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id } = event.data;
  try {
    const response: WorkerResponse = { id, payload: await handle(event.data) };
    self.postMessage(response);
  } catch (error) {
    const response: WorkerResponse = { id, failure: error instanceof Error ? error.message : String(error) };
    self.postMessage(response);
  }
};
