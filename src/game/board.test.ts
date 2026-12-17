import { describe, expect, it } from "vitest";
import { CHAPTERS } from "../content/chapters";
import { SUSPECTS } from "../content/story";
import { createProgress, recordSolved } from "../domain/progress";
import { buildBoard, nextPlayableChapter } from "./board";

const solved = (...ids: string[]) => ids.reduce((progress, id) => recordSolved(progress, id, 100), createProgress());
const entryFor = (board: ReturnType<typeof buildBoard>, id: string) => board.find((e) => e.suspect.id === id)!;

describe("buildBoard", () => {
  it("starts with every suspect pending and no notes", () => {
    const board = buildBoard(createProgress(), CHAPTERS, SUSPECTS);
    expect(board).toHaveLength(SUSPECTS.length);
    expect(board.every((e) => e.status === "pendiente" && e.notes.length === 0)).toBe(true);
  });

  it("applies findings only from solved chapters", () => {
    const board = buildBoard(solved("01-la-lista", "02-quien-subio"), CHAPTERS, SUSPECTS);
    expect(entryFor(board, "marina").status).toBe("sospechoso");
    expect(entryFor(board, "elena").status).toBe("pendiente");
  });

  it("lets later chapters override the status and keeps every note in order", () => {
    const ids = CHAPTERS.slice(0, 8).map((c) => c.id);
    const tomas = entryFor(buildBoard(solved(...ids), CHAPTERS, SUSPECTS), "tomas");
    expect(tomas.status).toBe("descartado");
    expect(tomas.notes.length).toBeGreaterThanOrEqual(3);
  });

  it("ends with Elena as the key suspect once everything is solved", () => {
    const board = buildBoard(solved(...CHAPTERS.map((c) => c.id)), CHAPTERS, SUSPECTS);
    expect(entryFor(board, "elena").status).toBe("clave");
  });
});

describe("nextPlayableChapter", () => {
  it("is the first chapter for a new player", () => {
    expect(nextPlayableChapter(createProgress(), CHAPTERS)?.number).toBe(1);
  });
  it("is the first unsolved chapter", () => {
    expect(nextPlayableChapter(solved("01-la-lista", "02-quien-subio"), CHAPTERS)?.number).toBe(3);
  });
  it("is undefined when the case is fully solved", () => {
    expect(nextPlayableChapter(solved(...CHAPTERS.map((c) => c.id)), CHAPTERS)).toBeUndefined();
  });
});
