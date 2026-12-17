import type { LessonBlock } from "../../game/chapter";
import { code, h } from "../dom";

export function renderLesson(blocks: LessonBlock[], open: boolean): HTMLElement {
  return h(
    "details",
    { open },
    h("summary", { text: "Expediente de formación" }),
    h(
      "div",
      { class: "body stack" },
      ...blocks.map((block) => (block.kind === "text" ? h("p", { text: block.text }) : code(block.sql))),
    ),
  );
}
