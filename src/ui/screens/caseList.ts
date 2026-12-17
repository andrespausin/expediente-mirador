import { CHAPTERS } from "../../content/chapters";
import { isUnlocked } from "../../domain/progress";
import type { Ctx } from "../context";
import { h } from "../dom";

const IDS = CHAPTERS.map((c) => c.id);

export function caseListScreen(ctx: Ctx): HTMLElement {
  const progress = ctx.store.state;
  const items = CHAPTERS.map((chapter) => {
    const unlocked = isUnlocked(progress, IDS, chapter.id);
    const record = progress.chapters[chapter.id];
    const link = h(
      "a",
      { class: "chapter-link", href: unlocked ? `#/caso/${chapter.id}` : "#/caso", "aria-disabled": String(!unlocked) },
      h("span", { class: "chapter-number", text: String(chapter.number).padStart(2, "0") }),
      h("div", null, h("h3", { text: chapter.title }), h("small", { text: chapter.concept })),
      record?.solved
        ? h("span", { class: "stamp stamp-ok", text: `${record.score} pts` })
        : h("span", { class: "muted mono", text: unlocked ? "Abierto" : "Cerrado" }),
    );
    return h("li", null, link);
  });

  return h(
    "div",
    { class: "stack" },
    h("p", { class: "kicker", text: "Expediente" }),
    h("h2", { text: "Los diez capítulos" }),
    h("p", { class: "muted", text: "Cada informe desbloquea el siguiente. La dificultad sube: de un SELECT sencillo a CTEs y funciones de ventana." }),
    h("ol", { class: "chapter-list" }, ...items),
  );
}
