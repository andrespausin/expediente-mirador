import type { TableInfo } from "../../game/schemaInspector";
import { h, replaceChildren } from "../dom";
import { loadAssist, saveAssist } from "../drafts";

export const INVESTIGATION_CHIPS = [
  "SELECT", "FROM", "WHERE", "JOIN", "ON", "AND", "OR", "NOT", "GROUP BY", "HAVING", "ORDER BY", "LIMIT",
  "COUNT(*)", "DISTINCT", "BETWEEN", "LIKE", "IS NULL", "LEFT JOIN", "EXISTS", "WITH", "AS", "()", "'", ",", "=", "<>", "*",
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

  const emitChange = () => options.onChange(area.value);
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

  const insert = (text: string) => {
    const bare = text === "," || text === "()" || text === "'" || text === ";";
    insertAtCursor(area, bare ? text : `${text} `);
    emitChange();
    area.focus();
  };
  const chipButton = (text: string) => h("button", { class: "chip", type: "button", text, on: { click: () => insert(text) } });

  const groups: { id: string; label: string; render(): HTMLElement }[] = [
    { id: "sql", label: "SQL", render: () => h("div", { class: "chips" }, ...options.chips.map(chipButton)) },
  ];
  if (options.tables?.length) {
    const tables = options.tables;
    groups.push(
      { id: "tablas", label: "Tablas", render: () => h("div", { class: "chips" }, ...tables.map((t) => chipButton(t.name))) },
      {
        id: "columnas",
        label: "Columnas",
        render: () =>
          h(
            "div",
            { class: "chips-columns" },
            ...tables.map((t) =>
              h("div", { class: "chip-group" }, h("span", { class: "chip-group-label", text: t.name }), h("div", { class: "chips chips-wrap" }, ...t.columns.map((c) => chipButton(c.name)))),
            ),
          ),
      },
    );
  }

  const body = h("div", { class: "chips-body" });
  const picker = h("div", { class: "chips-picker", role: "group", "aria-label": "Tipo de atajos" });
  const pickerButtons = new Map<string, HTMLButtonElement>();
  const showGroup = (id: string) => {
    for (const [key, button] of pickerButtons) button.setAttribute("aria-pressed", String(key === id));
    replaceChildren(body, groups.find((g) => g.id === id)!.render());
  };
  for (const group of groups) {
    const button = h("button", { class: "chip-tab", type: "button", text: group.label, on: { click: () => showGroup(group.id) } });
    pickerButtons.set(group.id, button);
    picker.append(button);
  }

  const helpers = h("div", { class: "chips-panel", role: "group", "aria-label": "Atajos de SQL" }, picker, body);
  const toggle = h("button", { class: "btn btn-quiet assist-toggle", type: "button" });
  const applyAssist = (on: boolean) => {
    helpers.hidden = !on;
    toggle.setAttribute("aria-pressed", String(!on));
    toggle.textContent = on ? "⌨ Modo manual: escribir todo a mano" : "⌨ Modo manual activado · mostrar atajos";
  };
  toggle.addEventListener("click", () => {
    const next = helpers.hidden === true;
    saveAssist(next);
    applyAssist(next);
  });
  showGroup("sql");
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
