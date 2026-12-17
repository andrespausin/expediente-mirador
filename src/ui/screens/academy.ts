import { MODELING_LEVELS } from "../../content/modelingLevels";
import { isUnlocked, recordFailedAttempt, recordSolved } from "../../domain/progress";
import { checkSandboxScript } from "../../domain/queryGuard";
import { calculateChapterScore } from "../../domain/scoring";
import type { ModelingReport } from "../../game/modelingEvaluator";
import type { ModelingLevel } from "../../game/modelingLevel";
import { inspectSchema } from "../../game/schemaInspector";
import type { Ctx } from "../context";
import { createEditor, MODELING_CHIPS } from "../components/editor";
import { createHints } from "../components/hints";
import { renderLesson } from "../components/lesson";
import { renderOutcome } from "../components/resultTable";
import { renderSchema } from "../components/schemaView";
import { createTabs } from "../components/tabs";
import { code, h, replaceChildren } from "../dom";
import { loadDraft, saveDraft } from "../drafts";

const IDS = MODELING_LEVELS.map((l) => l.id);

export function academyScreen(ctx: Ctx): HTMLElement {
  const progress = ctx.store.state;
  const items = MODELING_LEVELS.map((level) => {
    const unlocked = isUnlocked(progress, IDS, level.id);
    const record = progress.chapters[level.id];
    return h(
      "li",
      null,
      h(
        "a",
        { class: "chapter-link", href: unlocked ? `#/academia/${level.id}` : "#/academia", "aria-disabled": String(!unlocked) },
        h("span", { class: "chapter-number", text: `M${level.number}` }),
        h("div", null, h("h3", { text: level.title }), h("small", { text: level.concept })),
        record?.solved ? h("span", { class: "stamp stamp-ok", text: `${record.score} pts` }) : h("span", { class: "muted mono", text: unlocked ? "Abierto" : "Cerrado" }),
      ),
    );
  });
  return h(
    "div",
    { class: "stack" },
    h("p", { class: "kicker", text: "Academia" }),
    h("h2", { text: "Modelado de datos" }),
    h("p", { class: "muted", text: "Aquí no consultas: diseñas. Escribes el esquema (CREATE TABLE) y la academia lo prueba intentando insertar datos buenos y malos." }),
    h("ol", { class: "chapter-list" }, ...items),
  );
}

export function levelScreen(ctx: Ctx, id: string): HTMLElement {
  const level = MODELING_LEVELS.find((l) => l.id === id);
  if (!level || !isUnlocked(ctx.store.state, IDS, id)) {
    return h("div", { class: "stack" }, h("div", { class: "note note-warn" }, h("p", { text: "Ese nivel no está disponible todavía." })), h("a", { class: "btn btn-block", href: "#/academia", text: "Volver a la academia" }));
  }

  const preview = h("div", { class: "stack" });
  const feedback = h("div", { class: "stack", "aria-live": "polite" });
  const editor = createEditor({
    initial: loadDraft(id) ?? level.starter,
    chips: MODELING_CHIPS,
    label: "Script SQL del taller",
    onChange: (value) => saveDraft(id, value),
    onRunShortcut: () => void previewDesign(),
  });
  let tabs: ReturnType<typeof createTabs>;

  async function previewDesign(): Promise<void> {
    const guard = checkSandboxScript(editor.value());
    if (!guard.allowed) return replaceChildren(preview, h("div", { class: "note note-warn", role: "alert" }, h("p", { text: guard.reason })));
    const session = await ctx.engine.openSession({ script: level!.setupSql });
    try {
      const outcome = await session.run(editor.value());
      if (!outcome.ok) return replaceChildren(preview, renderOutcome(outcome));
      replaceChildren(preview, h("p", { class: "kicker", text: "Así queda tu esquema" }), renderSchema(await inspectSchema(session)), outcome.result.columns.length ? renderOutcome(outcome) : null);
    } finally {
      session.dispose();
    }
  }

  async function check(button: HTMLButtonElement): Promise<void> {
    button.disabled = true;
    replaceChildren(feedback, h("p", { class: "muted", text: "La academia prueba tu diseño…" }));
    try {
      const report = await ctx.modeling.evaluate(level!, editor.value());
      applyReport(report);
    } finally {
      button.disabled = false;
    }
  }

  function applyReport(report: ModelingReport): void {
    if (report.error) return replaceChildren(feedback, h("div", { class: "note note-error", role: "alert" }, h("p", { text: report.error })));
    const list = h("ul", { class: "checks" }, ...report.checks.map((c) =>
      h("li", { class: c.passed ? "pass" : "fail" }, h("span", { class: "mark", "aria-hidden": "true", text: c.passed ? "✓" : "✗" }), h("span", null, c.label, c.detail && !c.passed ? h("small", { text: c.detail }) : null, h("span", { class: "visually-hidden", text: c.passed ? " (correcto)" : " (falla)" }))),
    ));
    if (!report.passed) {
      ctx.store.update((p) => recordFailedAttempt(p, level!.id));
      return replaceChildren(feedback, h("p", { class: "kicker", text: "Resultado de las pruebas" }), list);
    }
    const before = ctx.store.state.chapters[level!.id];
    const score = calculateChapterScore({ mode: ctx.store.state.mode, failedAttempts: before?.failedAttempts ?? 0, hintsUsed: before?.hintsUsed ?? 0, techniqueBonus: false });
    ctx.store.update((p) => recordSolved(p, level!.id, score));
    const next = MODELING_LEVELS[level!.number];
    replaceChildren(
      feedback,
      h("p", { class: "kicker", text: "Resultado de las pruebas" }),
      list,
      h("section", { class: "card stack" }, h("span", { class: "stamp stamp-ok stamp-big", text: "Diseño aprobado" }), h("p", { text: level!.debrief }), h("p", { class: "mono muted", text: `+${score} puntos` }),
        h("details", null, h("summary", { text: "Solución de referencia" }), h("div", { class: "body" }, code(level!.referenceSolution))),
        next ? h("a", { class: "btn btn-primary btn-block", href: `#/academia/${next.id}`, text: `Siguiente: ${next.title}` }) : h("a", { class: "btn btn-primary btn-block", href: "#/", text: "Has completado la academia" })),
    );
    feedback.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const checkButton = h("button", { class: "btn btn-primary", type: "button", text: "Comprobar diseño" });
  checkButton.addEventListener("click", () => void check(checkButton));

  const missionPanel = h(
    "div",
    { class: "stack" },
    h("div", { class: "paper" }, h("p", { class: "kicker", text: "Encargo" }), h("p", { text: level.mission })),
    renderLesson(level.lesson, !ctx.store.state.chapters[id]?.solved),
    h("button", { class: "btn btn-primary btn-block", type: "button", text: "Ir al taller", on: { click: () => tabs.select("taller") } }),
  );
  const workshopPanel = h(
    "div",
    { class: "stack" },
    h("details", null, h("summary", { text: "Recordar el encargo" }), h("div", { class: "body" }, h("p", { text: level.mission }))),
    editor.element,
    h("div", { class: "btn-row" }, h("button", { class: "btn btn-quiet", type: "button", text: "Previsualizar", on: { click: () => void previewDesign() } }), checkButton),
    preview,
    feedback,
    createHints(ctx, id, level.hints),
  );
  const startPanel = h("div", { class: "stack" }, h("p", { class: "muted", text: "Lo que ya existe antes de que escribas nada." }), h("div", { id: "setup-schema" }));
  void showSetup(level, ctx, startPanel);

  tabs = createTabs(
    [{ id: "mision", label: "Encargo", panel: missionPanel }, { id: "taller", label: "Taller", panel: workshopPanel }, { id: "inicio", label: "Partida", panel: startPanel }],
    ctx.store.state.chapters[id]?.solved ? "taller" : "mision",
    `nivel-${level.number}`,
  );

  return h(
    "div",
    { class: "stack" },
    h("div", { class: "screen-head" }, h("a", { class: "back", href: "#/academia", "aria-label": "Volver a la academia", text: "← Academia" }), h("div", null, h("p", { class: "kicker", style: "margin:0", text: `Nivel ${level.number} · ${level.concept}` }), h("h2", { text: level.title }))),
    tabs.element,
  );
}

async function showSetup(level: ModelingLevel, ctx: Ctx, panel: HTMLElement): Promise<void> {
  const session = await ctx.engine.openSession({ script: level.setupSql });
  try {
    const tables = await inspectSchema(session);
    const target = panel.querySelector("#setup-schema")!;
    replaceChildren(target, tables.length ? renderSchema(tables) : h("div", { class: "note" }, h("p", { text: "Empiezas con una base de datos vacía." })));
  } finally {
    session.dispose();
  }
}
