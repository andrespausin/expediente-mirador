import { ProgressRepository, solvedCount, totalScore } from "../../domain/progress";
import { rankFor } from "../../domain/scoring";
import { CHAPTERS } from "../../content/chapters";
import type { SlotInfo } from "../../domain/saveSlots";
import type { Ctx } from "../context";
import { h, replaceChildren } from "../dom";
import { clearDrafts } from "../drafts";

/** Cambiar de partida recarga la app: así todo el estado nace limpio de esa partida. */
function reopen(): void {
  location.hash = "#/";
  location.reload();
}

export function slotsScreen(ctx: Ctx): HTMLElement {
  const list = h("div", { class: "stack" });
  const nameInput = h("input", { class: "text-input", type: "text", maxlength: "24", placeholder: "Nombre de la nueva partida", "aria-label": "Nombre de la nueva partida", autocomplete: "off" });

  const repoFor = (slot: SlotInfo) => new ProgressRepository(ctx.storage, ctx.slots.progressKey(slot.id));

  const afterChange = (wasActive: boolean) => (wasActive ? reopen() : render());

  /** Botón de dos toques: el primero pide confirmación, el segundo ejecuta. */
  const dangerButton = (label: string, confirmLabel: string, action: () => void): HTMLButtonElement => {
    const button = h("button", { class: "btn btn-quiet btn-block", type: "button", text: label }) as HTMLButtonElement;
    let armed = false;
    button.addEventListener("click", () => {
      if (!armed) {
        armed = true;
        button.textContent = confirmLabel;
        button.classList.add("btn-danger");
        setTimeout(() => {
          armed = false;
          button.textContent = label;
          button.classList.remove("btn-danger");
        }, 5000);
        return;
      }
      action();
    });
    return button;
  };

  function card(slot: SlotInfo): HTMLElement {
    const progress = repoFor(slot).load();
    const isActive = slot.id === ctx.slots.activeId();
    return h(
      "section",
      { class: "card stack" },
      h("p", { class: "kicker", text: isActive ? "Partida activa" : "Partida guardada" }),
      h("h3", { text: slot.name }),
      h("p", { class: "mono muted", text: `${rankFor(totalScore(progress))} · ${totalScore(progress)} puntos · caso ${solvedCount(progress)}/${CHAPTERS.length}` }),
      isActive
        ? h("a", { class: "btn btn-primary btn-block", href: "#/", text: "Seguir en esta partida" })
        : h("button", { class: "btn btn-primary btn-block", type: "button", text: "Jugar esta partida", on: { click: () => (ctx.slots.select(slot.id), reopen()) } }),
      h(
        "div",
        { class: "btn-row" },
        h("button", {
          class: "btn btn-quiet", type: "button", text: "Renombrar",
          on: {
            click: () => {
              const name = window.prompt("Nuevo nombre de la partida", slot.name);
              if (name === null) return;
              ctx.slots.rename(slot.id, name);
              render();
            },
          },
        }),
        dangerButton("Empezar de cero", "¿Seguro? Toca otra vez", () => {
          repoFor(slot).clear();
          clearDrafts(slot.id);
          afterChange(isActive);
        }),
      ),
      dangerButton("Borrar partida", "¿Seguro? Se pierde todo", () => {
        const wasActive = isActive;
        ctx.slots.remove(slot.id);
        clearDrafts(slot.id);
        afterChange(wasActive);
      }),
    );
  }

  function render(): void {
    replaceChildren(list, ...ctx.slots.list().map(card));
  }
  render();

  const create = () => {
    ctx.slots.create((nameInput as HTMLInputElement).value);
    reopen();
  };

  return h(
    "div",
    { class: "stack-lg" },
    h("header", { class: "stack" }, h("p", { class: "kicker", text: "Archivo" }), h("h2", { text: "Tus partidas" }), h("p", { class: "muted", text: "Cada partida guarda su propio progreso y borradores en este dispositivo. Puedes tener varias a la vez." })),
    list,
    h(
      "section",
      { class: "card stack" },
      h("h3", { text: "Nueva partida" }),
      nameInput,
      h("button", { class: "btn btn-primary btn-block", type: "button", text: "Empezar partida nueva", on: { click: create } }),
    ),
  );
}
