import { recordHintOpened } from "../../domain/progress";
import { hintPolicyFor } from "../../domain/scoring";
import { h, replaceChildren } from "../dom";
import type { Ctx } from "../context";

export function createHints(ctx: Ctx, recordId: string, hints: readonly string[]): HTMLElement {
  const root = h("div", { class: "stack" });

  const render = () => {
    const progress = ctx.store.state;
    const policy = hintPolicyFor(progress.mode);
    const opened = progress.chapters[recordId]?.hintsUsed ?? 0;
    const next = opened + 1;

    const shown = hints.slice(0, opened).map((hint, index) =>
      h("div", { class: "hint" }, h("p", { class: "kicker", text: `Pista ${index + 1}` }), h("p", { text: hint })),
    );

    let control: HTMLElement;
    if (!policy.enabled) {
      control = h("div", { class: "note" }, h("p", { text: "Modo Comisario: sin pistas. Puntúa un 50 % más." }));
    } else if (next > hints.length) {
      control = h("p", { class: "muted", text: "Has usado todas las pistas." });
    } else {
      const cost = policy.penalties[next - 1];
      const label = cost === 0 ? `Pedir pista ${next} (gratis)` : `Pedir pista ${next} (−${cost} pts)`;
      control = h("button", {
        class: "btn btn-quiet btn-block", type: "button", text: label,
        on: { click: () => (ctx.store.update((p) => recordHintOpened(p, recordId, next)), render()) },
      });
    }
    replaceChildren(root, ...shown, control);
  };

  render();
  return root;
}
