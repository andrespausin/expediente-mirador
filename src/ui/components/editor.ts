import type { TableInfo } from "../../game/schemaInspector";
import { backspaceToken, insertChip, type Vocabulary } from "../../domain/sqlBuilder";
import { suggestNext, type Names } from "../../domain/sqlSuggest";
import { h, replaceChildren } from "../dom";
import { loadAssist, saveAssist } from "../drafts";

export const INVESTIGATION_CHIPS = [
  "SELECT", "FROM", "WHERE", "JOIN", "ON", "AND", "OR", "NOT", "GROUP BY", "HAVING", "ORDER BY", "LIMIT",
  "COUNT(*)", "SUM()", "AVG()", "MAX()", "MIN()", "DISTINCT", "ASC", "DESC", "BETWEEN", "LIKE", "IS NULL", "LEFT JOIN", "EXISTS", "WITH", "AS",
  "()", "'", ",", "=", "<>", ">", "<", ">=", "<=", "*",
];

export const MODELING_CHIPS = [
  "CREATE TABLE", "INSERT INTO", "VALUES", "SELECT", "FROM", "INTEGER", "TEXT", "REAL", "PRIMARY KEY", "NOT NULL",
  "UNIQUE", "REFERENCES", "CHECK ()", "ON DELETE CASCADE", "DISTINCT", "JOIN", "ON", "()", "'", ",", ";",
];

export interface Editor {
  element: HTMLElement;
  value(): string;
  set(value: string): void;
}

export interface EditorOptions {
  initial: string;
  chips: string[];
  /** Tablas del expediente: habilitan los atajos de tablas y columnas. */
  tables?: TableInfo[];
  label: string;
  onChange(value: string): void;
  onRunShortcut(): void;
}

export function createEditor(options: EditorOptions): Editor {
  const area = h("textarea", {
    class: "editor",
    "aria-label": options.label,
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    autocorrect: "off",
    rows: 8,
  });
  area.value = options.initial;

  let refresh: () => void = () => undefined;
  const emitChange = () => {
    options.onChange(area.value);
    refresh();
  };
  area.addEventListener("input", emitChange);
  area.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      options.onRunShortcut();
    } else if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      insertAtCursor(area, "  ");
      emitChange();
    }
  });

  const vocabulary: Vocabulary = {
    identifiers: new Set((options.tables ?? []).flatMap((t) => [t.name, ...t.columns.map((c) => c.name)]).map((name) => name.toLowerCase())),
  };
  const apply = (edit: { value: string; caret: number }) => {
    area.value = edit.value;
    area.setSelectionRange(edit.caret, edit.caret);
    emitChange();
    area.focus();
  };
  const insert = (text: string) => apply(insertChip(area.value, area.selectionStart, area.selectionEnd, text, vocabulary));
  const backspace = () => apply(backspaceToken(area.value, area.selectionStart, area.selectionEnd));
  const chipButton = (text: string) => h("button", { class: "chip", type: "button", text, on: { click: () => insert(text) } });

  const tables = options.tables ?? [];
  const names: Names = {
    tables: new Set(tables.map((t) => t.name.toLowerCase())),
    columns: new Set(tables.flatMap((t) => t.columns.map((c) => c.name.toLowerCase()))),
  };
  const smart = tables.length > 0;
  let showAll = !smart;

  const chipRow = (labels: string[]) => h("div", { class: "chips chips-wrap" }, ...labels.map(chipButton));
  const columnsByTable = () =>
    h(
      "div",
      { class: "chips-columns" },
      ...tables.map((t) => h("div", { class: "chip-group" }, h("span", { class: "chip-group-label", text: t.name }), chipRow(t.columns.map((c) => c.name)))),
    );

  const body = h("div", { class: "chips-body chips-scroll", "aria-live": "polite" });
  const renderPanel = () => {
    if (showAll) {
      replaceChildren(body, chipRow(options.chips), smart ? h("div", { class: "chip-group" }, h("span", { class: "chip-group-label", text: "Tablas" }), chipRow(tables.map((t) => t.name))) : null, smart ? columnsByTable() : null);
      return;
    }
    const next = suggestNext(area.value.slice(0, area.selectionStart), names);
    replaceChildren(
      body,
      next.hint ? h("p", { class: "chip-hint", text: next.hint }) : null,
      next.keywords.length ? chipRow(next.keywords) : null,
      next.fields === "tables" ? h("div", { class: "chip-group" }, h("span", { class: "chip-group-label", text: "Tablas" }), chipRow(tables.map((t) => t.name))) : null,
      next.fields === "columns" ? columnsByTable() : null,
      next.fields === "none" && next.keywords.length === 0 && !next.hint ? h("p", { class: "chip-hint", text: "Escribe con ⌨ o toca ⌫ para corregir." }) : null,
    );
  };
  refresh = renderPanel;

  const picker = h("div", { class: "chips-picker", role: "group", "aria-label": "Herramientas de la consola" });
  if (smart) {
    const modeButton = h("button", { class: "chip-tab", type: "button", text: "Ver todo", "aria-pressed": "false" });
    modeButton.addEventListener("click", () => {
      showAll = !showAll;
      modeButton.setAttribute("aria-pressed", String(showAll));
      modeButton.textContent = showAll ? "Ver sugerencias" : "Ver todo";
      renderPanel();
    });
    picker.append(modeButton);
  }

  let keyboardOn = false;
  const applyKeyboard = () => {
    area.setAttribute("inputmode", keyboardOn || helpers.hidden === true ? "text" : "none");
    keyboardButton.setAttribute("aria-pressed", String(keyboardOn));
  };
  const keyboardButton = h("button", { class: "chip-tab chip-action", type: "button", text: "⌨", "aria-label": "Mostrar el teclado del móvil", "aria-pressed": "false" });
  keyboardButton.addEventListener("click", () => {
    keyboardOn = !keyboardOn;
    applyKeyboard();
    if (keyboardOn) area.focus();
    else area.blur();
  });
  const backspaceButton = h("button", { class: "chip-tab chip-action", type: "button", text: "⌫", "aria-label": "Borrar la última palabra", on: { click: backspace } });
  picker.append(backspaceButton, keyboardButton);

  const helpers = h("div", { class: "chips-panel", role: "group", "aria-label": "Atajos de SQL" }, picker, body);
  const toggle = h("button", { class: "btn btn-quiet assist-toggle", type: "button" });
  const applyAssist = (on: boolean) => {
    helpers.hidden = !on;
    applyKeyboard();
    toggle.setAttribute("aria-pressed", String(!on));
    toggle.textContent = on ? "⌨ Modo manual: escribir todo a mano" : "⌨ Modo manual activado · mostrar atajos";
  };
  toggle.addEventListener("click", () => {
    const next = helpers.hidden === true;
    saveAssist(next);
    applyAssist(next);
  });
  renderPanel();
  area.addEventListener("click", renderPanel);
  area.addEventListener("keyup", renderPanel);
  applyAssist(loadAssist());

  return {
    element: h("div", { class: "editor-wrap" }, area, helpers, toggle),
    value: () => area.value,
    set: (value) => {
      area.value = value;
      emitChange();
    },
  };
}

function insertAtCursor(area: HTMLTextAreaElement, text: string): void {
  const { selectionStart, selectionEnd, value } = area;
  area.value = value.slice(0, selectionStart) + text + value.slice(selectionEnd);
  const caret = selectionStart + (text.endsWith("()") ? text.length - 1 : text.length);
  area.setSelectionRange(caret, caret);
}
