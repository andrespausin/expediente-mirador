import "./ui/styles.css";
import { CASE_SEED_SQL } from "./content/caseSeed";
import { ProgressRepository } from "./domain/progress";
import { SaveSlots } from "./domain/saveSlots";
import { WorkerEngine } from "./engine/WorkerEngine";
import { GameStore } from "./game/gameStore";
import { ModelingEvaluator } from "./game/modelingEvaluator";
import { inspectSchema } from "./game/schemaInspector";
import { SubmissionEvaluator } from "./game/submissionEvaluator";
import { mountApp } from "./ui/app";
import { h, replaceChildren } from "./ui/dom";
import { setDraftScope } from "./ui/drafts";

const root = document.getElementById("app")!;

async function boot(): Promise<void> {
  replaceChildren(root, h("div", { class: "loading" }, h("p", { class: "kicker", text: "Abriendo el archivo policial…" })));

  const engine = new WorkerEngine(() => new Worker(new URL("./engine/sqlWorker.ts", import.meta.url), { type: "module" }));
  const seed = await engine.openSession({ script: CASE_SEED_SQL });
  const caseBytes = await seed.snapshot();
  seed.dispose();

  const explore = await engine.openSession({ bytes: caseBytes, readOnly: true });
  const storage = (() => {
    try {
      return window.localStorage;
    } catch {
      return { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };
    }
  })();

  const slots = new SaveSlots(storage);
  setDraftScope(slots.activeId());

  mountApp(root, {
    engine,
    evaluator: new SubmissionEvaluator(engine, caseBytes),
    modeling: new ModelingEvaluator(engine),
    explore,
    schema: await inspectSchema(explore),
    store: new GameStore(new ProgressRepository(storage, slots.progressKey(slots.activeId()))),
    slots,
    storage,
    go: (path) => {
      location.hash = path;
    },
  });
}

boot().catch((error: unknown) => {
  console.error(error);
  replaceChildren(
    root,
    h("div", { class: "loading" }, h("h2", { text: "No se pudo abrir el archivo" }), h("p", { class: "muted", text: "Tu navegador no pudo iniciar la base de datos. Prueba a recargar o a usar un navegador actualizado." })),
  );
});
