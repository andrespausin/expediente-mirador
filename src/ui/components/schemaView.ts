import type { TableInfo } from "../../game/schemaInspector";
import { h } from "../dom";

export function renderSchema(tables: TableInfo[], onPick?: (table: string) => void): HTMLElement {
  if (tables.length === 0) {
    return h("div", { class: "note" }, h("p", { text: "Todavía no hay tablas. Ejecuta tu script para verlas aquí." }));
  }
  return h("div", { class: "schema-grid" }, ...tables.map((table) => tableCard(table, onPick)));
}

function tableCard(table: TableInfo, onPick?: (table: string) => void): HTMLElement {
  const foreignKeys = new Map(table.foreignKeys.map((fk) => [fk.column, fk]));
  const items = table.columns.map((column) => {
    const fk = foreignKeys.get(column.name);
    return h(
      "li",
      null,
      h("strong", { text: column.name }),
      h("span", { class: "col-type", text: column.type || "—" }),
      column.primaryKey ? h("span", { class: "badge", text: "PK" }) : null,
      fk ? h("span", { class: "badge badge-fk", text: `FK → ${fk.refTable}.${fk.refColumn}${fk.onDelete === "CASCADE" ? " ⟳" : ""}` }) : null,
      column.notNull && !column.primaryKey ? h("span", { class: "badge", text: "NOT NULL" }) : null,
      table.uniqueKeys.some((key) => key.length === 1 && key[0] === column.name) ? h("span", { class: "badge", text: "UNIQUE" }) : null,
    );
  });
  return h(
    "section",
    { class: "card table-card" },
    h("h3", { text: table.name }),
    h("ul", { class: "col-list" }, ...items),
    onPick
      ? h("button", { class: "btn btn-quiet", type: "button", style: "margin-top:.75rem;min-height:44px", text: "Ver 5 filas", on: { click: () => onPick(table.name) } })
      : null,
  );
}
