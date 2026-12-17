import { h } from "../dom";

export interface TabSpec {
  id: string;
  label: string;
  panel: HTMLElement;
}

export interface Tabs {
  element: HTMLElement;
  select(id: string): void;
}

export function createTabs(specs: TabSpec[], initial: string, groupId: string): Tabs {
  const buttons = new Map<string, HTMLButtonElement>();

  const select = (id: string) => {
    for (const spec of specs) {
      const active = spec.id === id;
      spec.panel.hidden = !active;
      buttons.get(spec.id)!.setAttribute("aria-selected", String(active));
      buttons.get(spec.id)!.tabIndex = active ? 0 : -1;
    }
  };

  const list = h("div", { class: "tabs", role: "tablist" });
  for (const spec of specs) {
    spec.panel.setAttribute("role", "tabpanel");
    spec.panel.id = `${groupId}-${spec.id}-panel`;
    const button = h("button", {
      class: "tab", type: "button", role: "tab", id: `${groupId}-${spec.id}`, "aria-controls": spec.panel.id, text: spec.label,
      on: { click: () => select(spec.id) },
    });
    button.addEventListener("keydown", (event) => {
      const index = specs.findIndex((s) => s.id === spec.id);
      const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      const next = specs[(index + step + specs.length) % specs.length];
      select(next.id);
      buttons.get(next.id)!.focus();
    });
    buttons.set(spec.id, button);
    list.append(button);
  }
  select(initial);

  const element = h("div", null, list, ...specs.map((s) => s.panel));
  return { element, select };
}
