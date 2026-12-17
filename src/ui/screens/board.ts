import { CHAPTERS } from "../../content/chapters";
import { SUSPECTS, VICTIM } from "../../content/story";
import { solvedCount } from "../../domain/progress";
import { buildBoard } from "../../game/board";
import type { Ctx } from "../context";
import { h } from "../dom";

const STATUS_LABEL = { pendiente: "Sin evaluar", sospechoso: "Sospechoso", descartado: "Descartado", clave: "Clave" } as const;

export function boardScreen(ctx: Ctx): HTMLElement {
  const progress = ctx.store.state;
  const entries = buildBoard(progress, CHAPTERS, SUSPECTS);
  const ready = solvedCount(progress) === CHAPTERS.length;

  const cards = entries.map(({ suspect, status, notes }) =>
    h(
      "article",
      { class: `card suspect ${status === "descartado" ? "is-discarded" : ""}` },
      h("header", null, h("div", null, h("h3", { text: suspect.name }), h("p", { class: "muted", style: "margin:0", text: suspect.role })), h("span", { class: `status status-${status}`, text: STATUS_LABEL[status] })),
      h("p", { class: "muted", text: suspect.bio }),
      notes.length ? h("ul", null, ...notes.map((n) => h("li", { text: `Cap. ${n.chapterNumber}: ${n.text}` }))) : null,
    ),
  );

  return h(
    "div",
    { class: "stack" },
    h("p", { class: "kicker", text: "Pizarra del caso" }),
    h("h2", { text: "Sospechosos" }),
    h("div", { class: "paper" }, h("p", { class: "kicker", text: "Víctima" }), h("p", { text: `${VICTIM.name}. ${VICTIM.bio}` })),
    h("div", { class: "suspects" }, ...cards),
    ready
      ? h("a", { class: "btn btn-primary btn-block", href: "#/acusar", text: "Presentar la acusación" })
      : h("p", { class: "muted", text: "La pizarra se completa a medida que resuelves capítulos." }),
  );
}
