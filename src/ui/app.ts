import { totalScore } from "../domain/progress";
import type { Ctx } from "./context";
import { h, replaceChildren } from "./dom";
import { academyScreen, levelScreen } from "./screens/academy";
import { boardScreen } from "./screens/board";
import { caseListScreen } from "./screens/caseList";
import { chapterScreen } from "./screens/chapter";
import { homeScreen } from "./screens/home";
import { slotsScreen } from "./screens/slots";
import { verdictScreen } from "./screens/verdict";

const NAV = [
  { href: "#/", label: "Inicio", match: (p: string) => p === "/" },
  { href: "#/caso", label: "Caso", match: (p: string) => p.startsWith("/caso") || p.startsWith("/acusar") },
  { href: "#/pizarra", label: "Pizarra", match: (p: string) => p.startsWith("/pizarra") },
  { href: "#/academia", label: "Academia", match: (p: string) => p.startsWith("/academia") },
];

export function mountApp(root: HTMLElement, ctx: Ctx): void {
  const score = h("span", { class: "score" });
  const main = h("main", { id: "contenido", tabindex: -1 });
  const nav = h("nav", { class: "bottomnav", "aria-label": "Principal" });

  const refreshScore = () => {
    replaceChildren(score, h("strong", { text: String(totalScore(ctx.store.state)) }), " pts");
  };

  const render = () => {
    const path = location.hash.replace(/^#/, "") || "/";
    refreshScore();
    replaceChildren(
      nav,
      ...NAV.map((item) => h("a", { href: item.href, text: item.label, ...(item.match(path) ? { "aria-current": "page" } : {}) })),
    );
    replaceChildren(main, screenFor(path, ctx));
    window.scrollTo({ top: 0 });
    document.title = "Expediente Mirador · Aprende SQL resolviendo un crimen";
  };

  ctx.store.subscribe(refreshScore);
  window.addEventListener("hashchange", render);

  replaceChildren(
    root,
    h(
      "div",
      { class: "shell" },
      h("a", { class: "visually-hidden", href: "#contenido", text: "Saltar al contenido" }),
      h("header", { class: "topbar" }, h("a", { class: "brand", href: "#/" }, "Expediente ", h("b", { text: "Mirador" })), score),
      main,
      nav,
    ),
  );
  render();
}

function screenFor(path: string, ctx: Ctx): HTMLElement {
  const parts = path.split("/").filter(Boolean);
  const [section, id] = parts;
  switch (section) {
    case undefined:
      return homeScreen(ctx);
    case "caso":
      return id ? chapterScreen(ctx, id) : caseListScreen(ctx);
    case "pizarra":
      return boardScreen(ctx);
    case "acusar":
      return verdictScreen(ctx);
    case "partidas":
      return slotsScreen(ctx);
    case "academia":
      return id ? levelScreen(ctx, id) : academyScreen(ctx);
    default:
      return h("div", { class: "note note-warn" }, h("p", { text: "Esa página no existe." }), h("a", { href: "#/", text: "Volver al inicio" }));
  }
}
