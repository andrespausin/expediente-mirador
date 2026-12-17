import type { QueryOutcome } from "../../engine/SqlEngine";
import { h } from "../dom";

const DISPLAY_LIMIT = 200;

export function renderOutcome(outcome: QueryOutcome): HTMLElement {
  if (!outcome.ok) {
    return h("div", { class: "note note-error", role: "alert" }, h("p", { text: outcome.error }));
  }
  const { columns, rows } = outcome.result;
  if (columns.length === 0) {
    return h("div", { class: "note note-ok" }, h("p", { text: "Sentencia ejecutada correctamente." }));
  }
  const shown = rows.slice(0, DISPLAY_LIMIT);
  const suffix =
    outcome.truncated || rows.length > DISPLAY_LIMIT ? ` · mostrando las primeras ${shown.length}` : "";
  const table = h(
    "table",
    { class: "data" },
    h("thead", null, h("tr", null, ...columns.map((column) => h("th", { scope: "col", text: column })))),
    h("tbody", null, ...shown.map((row) => h("tr", null, ...row.map(cell)))),
  );
  return h(
    "div",
    { class: "result" },
    h("p", { class: "result-meta", text: `${rows.length} fila(s) · ${outcome.elapsedMs.toFixed(0)} ms${suffix}` }),
    h("div", { class: "table-scroll", tabindex: 0, role: "region", "aria-label": "Resultado de la consulta" }, table),
  );
}

function cell(value: unknown): HTMLElement {
  if (value === null) return h("td", { class: "null", text: "NULL" });
  return h("td", { class: typeof value === "number" ? "num" : "", text: String(value) });
}
