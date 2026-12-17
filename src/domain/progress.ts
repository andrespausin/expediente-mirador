import { MODES, type Mode } from "./scoring";

export interface ChapterRecord {
  solved: boolean;
  failedAttempts: number;
  hintsUsed: number;
  score: number;
}

export interface Progress {
  mode: Mode;
  chapters: Record<string, ChapterRecord>;
  accusation: string | null;
}

export const LEGACY_PROGRESS_KEY = "expediente-mirador:progress:v1";

const blankRecord = (): ChapterRecord => ({ solved: false, failedAttempts: 0, hintsUsed: 0, score: 0 });

export const createProgress = (mode: Mode = "detective"): Progress => ({
  mode,
  chapters: {},
  accusation: null,
});

function updateChapter(progress: Progress, id: string, change: (record: ChapterRecord) => ChapterRecord): Progress {
  const current = progress.chapters[id] ?? blankRecord();
  return { ...progress, chapters: { ...progress.chapters, [id]: change(current) } };
}

export const recordFailedAttempt = (progress: Progress, id: string): Progress =>
  updateChapter(progress, id, (record) => ({ ...record, failedAttempts: record.failedAttempts + 1 }));

export const recordHintOpened = (progress: Progress, id: string, tier: number): Progress =>
  updateChapter(progress, id, (record) => ({ ...record, hintsUsed: Math.max(record.hintsUsed, tier) }));

export const recordSolved = (progress: Progress, id: string, score: number): Progress =>
  updateChapter(progress, id, (record) => ({ ...record, solved: true, score: Math.max(record.score, score) }));

export const withMode = (progress: Progress, mode: Mode): Progress => ({ ...progress, mode });

export const recordAccusation = (progress: Progress, suspectId: string): Progress => ({
  ...progress,
  accusation: suspectId,
});

const records = (progress: Progress): ChapterRecord[] => Object.values(progress.chapters);

export const totalScore = (progress: Progress): number =>
  records(progress).reduce((sum, record) => sum + (record.solved ? record.score : 0), 0);

export const solvedCount = (progress: Progress): number => records(progress).filter((r) => r.solved).length;

export function isUnlocked(progress: Progress, orderedIds: readonly string[], id: string): boolean {
  const position = orderedIds.indexOf(id);
  if (position === -1) return false;
  if (position === 0) return true;
  return progress.chapters[orderedIds[position - 1]]?.solved === true;
}

export const serializeProgress = (progress: Progress): string => JSON.stringify(progress);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isChapterRecord(value: unknown): value is ChapterRecord {
  return (
    isRecord(value) &&
    typeof value.solved === "boolean" &&
    typeof value.failedAttempts === "number" &&
    typeof value.hintsUsed === "number" &&
    typeof value.score === "number"
  );
}

export function parseProgress(raw: string): Progress {
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || !MODES.includes(data.mode as Mode) || !isRecord(data.chapters)) return createProgress();
    const chapters = data.chapters;
    if (!Object.values(chapters).every(isChapterRecord)) return createProgress();
    const accusation = typeof data.accusation === "string" ? data.accusation : null;
    return { mode: data.mode as Mode, chapters: chapters as Record<string, ChapterRecord>, accusation };
  } catch {
    return createProgress();
  }
}

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

/** Persists progress; storage can be missing or blocked, so failures are swallowed. */
export class ProgressRepository {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key: string = LEGACY_PROGRESS_KEY,
  ) {}

  load(): Progress {
    try {
      const raw = this.storage.getItem(this.key);
      return raw === null ? createProgress() : parseProgress(raw);
    } catch {
      return createProgress();
    }
  }

  save(progress: Progress): void {
    try {
      this.storage.setItem(this.key, serializeProgress(progress));
    } catch {
      /* progress simply won't persist in this browser */
    }
  }

  /** Forgets everything saved under this key. */
  clear(): void {
    try {
      if (this.storage.removeItem) this.storage.removeItem(this.key);
      else this.storage.setItem(this.key, serializeProgress(createProgress()));
    } catch {
      /* nothing to clear if storage is unavailable */
    }
  }
}
