import { h } from "../dom";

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

  const chips = h(
    "div",
    { class: "chips", role: "group", "aria-label": "Atajos de SQL" },
    ...options.chips.map((chip) =>
      h("button", {
        class: "chip", type: "button", text: chip,
        on: {
          click: () => {
            insertAtCursor(area, chip === "," || chip === "()" || chip === "'" ? chip : `${chip} `);
            emitChange();
            area.focus();
          },
        },
      }),
    ),
  );

  return {
    element: h("div", { class: "editor-wrap" }, area, chips),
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
