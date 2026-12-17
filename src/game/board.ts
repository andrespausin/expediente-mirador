import type { Suspect } from "../content/story";
import type { Progress } from "../domain/progress";
import type { Chapter, SuspectStatus } from "./chapter";

export type BoardStatus = SuspectStatus | "pendiente";

export interface BoardEntry {
  suspect: Suspect;
  status: BoardStatus;
  notes: { chapterNumber: number; text: string }[];
}

/** The evidence board: what the solved chapters have established about each suspect. */
export function buildBoard(progress: Progress, chapters: readonly Chapter[], suspects: readonly Suspect[]): BoardEntry[] {
  const board = new Map<string, BoardEntry>(
    suspects.map((suspect) => [suspect.id, { suspect, status: "pendiente", notes: [] }]),
  );
  for (const chapter of chapters) {
    if (!progress.chapters[chapter.id]?.solved) continue;
    for (const update of chapter.finding.updates) {
      const entry = board.get(update.suspectId);
      if (!entry) continue;
      entry.status = update.status;
      entry.notes.push({ chapterNumber: chapter.number, text: update.note });
    }
  }
  return [...board.values()];
}

export function nextPlayableChapter(progress: Progress, chapters: readonly Chapter[]): Chapter | undefined {
  return chapters.find((chapter) => !progress.chapters[chapter.id]?.solved);
}
