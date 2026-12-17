import { CHAPTERS } from "../../content/chapters";
import { MODELING_LEVELS } from "../../content/modelingLevels";
import { solvedCount, totalScore, withMode } from "../../domain/progress";
import { MODES, rankFor, type Mode } from "../../domain/scoring";
import { nextPlayableChapter } from "../../game/board";
import type { Ctx } from "../context";
import { h, replaceChildren } from "../dom";

const MODE_INFO: Record<Mode, { name: string; detail: string }> = {
  aprendiz: { name: "Aprendiz", detail: "Pistas gratis. Puntos ×0,5. Para aprender sin presión." },
  detective: { name: "Detective", detail: "Cada pista cuesta puntos. Puntos ×1. El modo recomendado." },
  comisario: { name: "Comisario", detail: "Sin pistas. Puntos ×1,5. Solo para quien ya domina SQL." },
};

export function homeScreen(ctx: Ctx): HTMLElement {
  const modeDetail = h("p", { class: "muted", "aria-live": "polite" });
  const buttons = h("div", { class: "segmented", role: "group", "aria-label": "Dificultad" });

  const renderMode = () => {
    const current = ctx.store.state.mode;
    modeDetail.textContent = MODE_INFO[current].detail;
    replaceChildren(
      buttons,
      ...MODES.map((mode) =>
        h("button", {
          type: "button", text: MODE_INFO[mode].name, "aria-pressed": String(mode === current),
          on: { click: () => (ctx.store.update((p) => withMode(p, mode)), renderMode()) },
        }),
      ),
    );
  };
  renderMode();

  const progress = ctx.store.state;
  const next = nextPlayableChapter(progress, CHAPTERS);
  const started = solvedCount(progress) > 0;
  const primary = !next
    ? h("a", { class: "btn btn-primary btn-block", href: "#/acusar", text: "Presentar la acusación" })
    : h("a", {
        class: "btn btn-primary btn-block", href: `#/caso/${next.id}`,
        text: started ? `Continuar: capítulo ${next.number}` : "Abrir el expediente",
      });

  const academySolved = MODELING_LEVELS.filter((l) => progress.chapters[l.id]?.solved).length;

  return h(
    "div",
    { class: "stack-lg" },
    h(
      "header",
      { class: "stack" },
      h("p", { class: "kicker", text: "Exp. 14-11-26 · Gran Hotel Mirador" }),
      h("h1", { text: "Quién mató a Julián Ferrer" }),
      h("p", { class: "lead", text: "Un crimen, diez capítulos y una base de datos. Escribe SQL para descubrir al asesino y aprende a modelar datos por el camino." }),
    ),
    h("div", { class: "tape", "aria-hidden": "true" }),
    h("section", { class: "stack" }, primary, h("a", { class: "btn btn-quiet btn-block", href: "#/academia", text: "Academia de modelado de datos" })),
    h(
      "section",
      { class: "card stack" },
      h("p", { class: "kicker", text: "Tu carrera" }),
      h("p", { class: "mono" }, `${rankFor(totalScore(progress))} · ${totalScore(progress)} puntos · caso ${solvedCount(progress)}/${CHAPTERS.length} · academia ${academySolved}/${MODELING_LEVELS.length}`),
    ),
    h(
      "section",
      { class: "card stack" },
      h("p", { class: "kicker", text: "Partida" }),
      h("p", { class: "mono", text: ctx.slots.active().name }),
      h("a", { class: "btn btn-quiet btn-block", href: "#/partidas", text: "Cambiar, borrar o empezar de cero" }),
    ),
    h("section", { class: "stack" }, h("h2", { text: "Dificultad" }), buttons, modeDetail),
    h(
      "section",
      { class: "stack" },
      h("h2", { text: "Cómo se juega" }),
      h("p", { text: "Cada capítulo enseña un concepto de SQL y te plantea una pregunta del caso. Escribes una consulta, la ejecutas contra el archivo policial y entregas tu informe. Si coincide con lo que la verdad dicta, avanzas." }),
      h("p", { text: "Las pistas restan puntos y las respuestas «de memoria» se detectan: el inspector prueba tu consulta con datos distintos." }),
    ),
  );
}
