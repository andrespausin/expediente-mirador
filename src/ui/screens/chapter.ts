import { CHAPTERS } from "../../content/chapters";
import { checkInvestigationQuery } from "../../domain/queryGuard";
import { isUnlocked, recordFailedAttempt, recordSolved } from "../../domain/progress";
import { calculateChapterScore, rankFor } from "../../domain/scoring";
import type { Chapter } from "../../game/chapter";
import type { Verdict } from "../../game/submissionEvaluator";
import { totalScore } from "../../domain/progress";
import type { Ctx } from "../context";
import { createEditor, INVESTIGATION_CHIPS } from "../components/editor";
import { createHints } from "../components/hints";
import { renderLesson } from "../components/lesson";
import { renderOutcome } from "../components/resultTable";
import { renderSchema } from "../components/schemaView";
import { createTabs } from "../components/tabs";
import { code, h, replaceChildren } from "../dom";
import { loadDraft, saveDraft } from "../drafts";

const ORDERED_IDS = CHAPTERS.map((c) => c.id);

export function chapterScreen(ctx: Ctx, id: string): HTMLElement {
  const chapter = CHAPTERS.find((c) => c.id === id);
  if (!chapter) return notice("No encuentro ese capítulo.", ctx);
  if (!isUnlocked(ctx.store.state, ORDERED_IDS, id)) {
    return notice("Este capítulo sigue bajo llave: resuelve el anterior primero.", ctx);
  }

  const feedback = h("div", { class: "stack", "aria-live": "polite" });
  const results = h("div");
  const editor = createEditor({
    initial: loadDraft(id) ?? `-- ${chapter.title}\n`,
    chips: INVESTIGATION_CHIPS,
    tables: ctx.schema,
    label: "Consulta SQL",
    onChange: (value) => saveDraft(id, value),
    onRunShortcut: () => void runQuery(),
  });
  let tabs: ReturnType<typeof createTabs>;

  async function runQuery(): Promise<void> {
    const sql = editor.value();
    const guard = checkInvestigationQuery(sql);
    if (!guard.allowed) {
      replaceChildren(results, h("div", { class: "note note-warn", role: "alert" }, h("p", { text: guard.reason })));
      return;
    }
    replaceChildren(results, h("p", { class: "muted", text: "Ejecutando…" }));
    replaceChildren(results, renderOutcome(await ctx.explore.run(sql)));
  }

  async function submit(button: HTMLButtonElement): Promise<void> {
    button.disabled = true;
    replaceChildren(feedback, h("p", { class: "muted", text: "El inspector revisa tu informe…" }));
    try {
      const verdict = await ctx.evaluator.evaluate(chapter!, editor.value());
      await applyVerdict(verdict);
    } finally {
      button.disabled = false;
    }
  }

  async function applyVerdict(verdict: Verdict): Promise<void> {
    switch (verdict.kind) {
      case "blocked":
        return replaceChildren(feedback, note("warn", [verdict.reason]));
      case "error":
        return replaceChildren(feedback, note("error", [verdict.message]));
      case "incorrect":
      case "hardcoded": {
        ctx.store.update((p) => recordFailedAttempt(p, chapter!.id));
        const title = verdict.kind === "hardcoded" ? "Respuesta sospechosa" : "El informe no cuadra";
        return replaceChildren(feedback, note("error", verdict.feedback, title));
      }
      case "correct": {
        const before = ctx.store.state.chapters[chapter!.id];
        const score = calculateChapterScore({
          mode: ctx.store.state.mode,
          failedAttempts: before?.failedAttempts ?? 0,
          hintsUsed: before?.hintsUsed ?? 0,
          techniqueBonus: verdict.techniqueBonus,
        });
        ctx.store.update((p) => recordSolved(p, chapter!.id, score));
        replaceChildren(feedback, solvedPanel(ctx, chapter!, { score, bonus: verdict.techniqueBonus ? chapter!.bonus?.label : undefined }));
        feedback.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  const submitButton = h("button", { class: "btn btn-primary", type: "button", text: "Entregar informe" });
  submitButton.addEventListener("click", () => void submit(submitButton));

  const solved = ctx.store.state.chapters[id]?.solved === true;
  if (solved) replaceChildren(feedback, solvedPanel(ctx, chapter, {}));

  const missionPanel = h(
    "div",
    { class: "stack" },
    h("div", { class: "paper" }, h("p", { class: "kicker", text: "Orden del inspector" }), h("p", { text: chapter.mission })),
    renderLesson(chapter.lesson, !solved && !(ctx.store.state.chapters[id]?.failedAttempts)),
    h("button", { class: "btn btn-primary btn-block", type: "button", text: "Ir a la consola", on: { click: () => tabs.select("consola") } }),
  );

  const consolePanel = h(
    "div",
    { class: "stack" },
    h("details", null, h("summary", { text: "Recordar la misión" }), h("div", { class: "body" }, h("p", { text: chapter.mission }))),
    editor.element,
    h(
      "div",
      { class: "btn-row" },
      h("button", { class: "btn btn-quiet", type: "button", text: "Ejecutar", on: { click: () => void runQuery() } }),
      submitButton,
    ),
    results,
    feedback,
    createHints(ctx, id, chapter.hints),
  );

  const schemaPanel = h(
    "div",
    { class: "stack" },
    h("p", { class: "muted", text: "Tablas del expediente. Pulsa «Ver 5 filas» para curiosear sin tocar tu consola." }),
    renderSchema(ctx.schema, async (table) => renderOutcome(await ctx.explore.run(`SELECT * FROM ${table} LIMIT 5;`))),
  );

  tabs = createTabs(
    [
      { id: "mision", label: "Misión", panel: missionPanel },
      { id: "consola", label: "Consola", panel: consolePanel },
      { id: "esquema", label: "Esquema", panel: schemaPanel },
    ],
    solved ? "consola" : "mision",
    `cap-${chapter.number}`,
  );

  return h(
    "div",
    { class: "stack" },
    h(
      "div",
      { class: "screen-head" },
      h("a", { class: "back", href: "#/caso", "aria-label": "Volver a los capítulos", text: "← Caso" }),
      h("div", null, h("p", { class: "kicker", style: "margin:0", text: `Capítulo ${chapter.number} · ${chapter.concept}` }), h("h2", { text: chapter.title })),
    ),
    tabs.element,
  );
}

function note(kind: "error" | "warn", lines: string[], title?: string): HTMLElement {
  return h(
    "div",
    { class: `note note-${kind}`, role: "alert" },
    title ? h("p", { class: "kicker", text: title }) : null,
    ...lines.map((line) => h("p", { text: line })),
  );
}

function solvedPanel(ctx: Ctx, chapter: Chapter, fresh: { score?: number; bonus?: string }): HTMLElement {
  const record = ctx.store.state.chapters[chapter.id];
  const isLast = chapter.number === CHAPTERS.length;
  const next = CHAPTERS[chapter.number];
  const score = fresh.score ?? record?.score ?? 0;
  return h(
    "section",
    { class: "card stack" },
    h("span", { class: `stamp stamp-ok ${fresh.score !== undefined ? "stamp-big" : ""}`, text: "Informe aceptado" }),
    h("h3", { text: chapter.finding.headline }),
    h("p", { text: chapter.finding.story }),
    h("p", { class: "mono muted", text: `+${score} puntos${fresh.bonus ? ` · bonus de técnica: ${fresh.bonus}` : ""} · total ${totalScore(ctx.store.state)} (${rankFor(totalScore(ctx.store.state))})` }),
    h("details", null, h("summary", { text: "Cómo lo resolvería el comisario" }), h("div", { class: "body stack" }, code(chapter.solution), h("p", { text: chapter.debrief }))),
    isLast
      ? h("a", { class: "btn btn-primary btn-block", href: "#/acusar", text: "Presentar la acusación" })
      : h("a", { class: "btn btn-primary btn-block", href: `#/caso/${next.id}`, text: `Siguiente: ${next.title}` }),
    h("a", { class: "btn btn-quiet btn-block", href: "#/pizarra", text: "Ver la pizarra" }),
  );
}

function notice(message: string, ctx: Ctx): HTMLElement {
  return h(
    "div",
    { class: "stack" },
    h("div", { class: "note note-warn" }, h("p", { text: message })),
    h("button", { class: "btn btn-block", type: "button", text: "Volver al caso", on: { click: () => ctx.go("#/caso") } }),
  );
}
