import { CHAPTERS } from "../../content/chapters";
import { EPILOGUE, SUSPECTS } from "../../content/story";
import { recordAccusation, solvedCount, totalScore } from "../../domain/progress";
import { rankFor } from "../../domain/scoring";
import type { Ctx } from "../context";
import { h, replaceChildren } from "../dom";

const CULPRIT_ID = "elena";

export function verdictScreen(ctx: Ctx): HTMLElement {
  if (solvedCount(ctx.store.state) < CHAPTERS.length) {
    return h("div", { class: "stack" }, h("div", { class: "note note-warn" }, h("p", { text: "Aún no tienes pruebas suficientes. Resuelve los diez capítulos antes de acusar." })), h("a", { class: "btn btn-block", href: "#/caso", text: "Volver al caso" }));
  }
  const root = h("div", { class: "stack" });
  if (ctx.store.state.accusation === CULPRIT_ID) {
    replaceChildren(root, epilogue(ctx));
    return root;
  }

  const message = h("div", { "aria-live": "polite" });
  const choices = SUSPECTS.map((suspect) =>
    h("label", { class: "radio-card" }, h("input", { type: "radio", name: "culpable", value: suspect.id }), h("span", null, h("strong", { text: suspect.name }), h("br"), h("span", { class: "muted", text: suspect.role }))),
  );
  const form = h(
    "form",
    { class: "stack", on: { submit: (event) => {
      event.preventDefault();
      const chosen = new FormData(form).get("culpable");
      if (typeof chosen !== "string") return replaceChildren(message, h("div", { class: "note note-warn", role: "alert" }, h("p", { text: "Elige a quién acusas." })));
      if (chosen !== CULPRIT_ID) {
        const name = SUSPECTS.find((s) => s.id === chosen)?.name ?? "esa persona";
        return replaceChildren(message, h("div", { class: "note note-error", role: "alert" }, h("p", { text: `La fiscal rechaza la acusación: nada en tus consultas sitúa a ${name} con medios, motivo y oportunidad. Revisa la pizarra.` })));
      }
      ctx.store.update((p) => recordAccusation(p, chosen));
      replaceChildren(root, epilogue(ctx));
    } } },
    ...choices,
    h("button", { class: "btn btn-primary btn-block", type: "submit", text: "Presentar acusación" }),
    message,
  );

  replaceChildren(root, h("p", { class: "kicker", text: "Última decisión" }), h("h2", { text: "¿A quién acusas?" }), h("p", { class: "muted", text: "Tus consultas ya lo dicen todo. Elige con la pizarra delante." }), form);
  return root;
}

function epilogue(ctx: Ctx): HTMLElement {
  const total = totalScore(ctx.store.state);
  return h(
    "div",
    { class: "stack" },
    h("span", { class: "stamp stamp-ok stamp-big", text: EPILOGUE.title }),
    h("h2", { text: "Elena Vidal, detenida" }),
    h("div", { class: "tape", "aria-hidden": "true" }),
    ...EPILOGUE.text.map((paragraph) => h("p", { text: paragraph })),
    h("section", { class: "card" }, h("p", { class: "kicker", text: "Tu expediente" }), h("p", { class: "mono", text: `${rankFor(total)} · ${total} puntos · modo ${ctx.store.state.mode}` })),
    h("a", { class: "btn btn-primary btn-block", href: "#/academia", text: "Sigue con la Academia de modelado" }),
    h("a", { class: "btn btn-quiet btn-block", href: "#/caso", text: "Repasar capítulos" }),
  );
}
