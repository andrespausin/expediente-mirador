import { describe, expect, it } from "vitest";
import {
  ProgressRepository,
  createProgress,
  isUnlocked,
  parseProgress,
  recordAccusation,
  recordFailedAttempt,
  recordHintOpened,
  recordSolved,
  serializeProgress,
  solvedCount,
  totalScore,
  withMode,
  type KeyValueStorage,
} from "./progress";

const ORDER = ["c1", "c2", "c3"];

describe("progress transitions", () => {
  it("starts empty in detective mode", () => {
    const progress = createProgress();
    expect(progress.mode).toBe("detective");
    expect(totalScore(progress)).toBe(0);
    expect(solvedCount(progress)).toBe(0);
  });

  it("counts failed attempts per chapter without mutating the original", () => {
    const original = createProgress();
    const next = recordFailedAttempt(recordFailedAttempt(original, "c1"), "c1");
    expect(next.chapters.c1.failedAttempts).toBe(2);
    expect(original.chapters.c1).toBeUndefined();
  });

  it("remembers the deepest hint tier opened", () => {
    let progress = recordHintOpened(createProgress(), "c1", 2);
    progress = recordHintOpened(progress, "c1", 1);
    expect(progress.chapters.c1.hintsUsed).toBe(2);
  });

  it("stores the score of a solved chapter and keeps the best one", () => {
    let progress = recordSolved(createProgress(), "c1", 70);
    progress = recordSolved(progress, "c1", 40);
    expect(progress.chapters.c1).toMatchObject({ solved: true, score: 70 });
    progress = recordSolved(progress, "c1", 90);
    expect(totalScore(progress)).toBe(90);
  });

  it("changes mode without touching the chapters", () => {
    const progress = withMode(recordSolved(createProgress(), "c1", 50), "comisario");
    expect(progress.mode).toBe("comisario");
    expect(progress.chapters.c1.solved).toBe(true);
  });

  it("records the final accusation", () => {
    expect(recordAccusation(createProgress(), "elena").accusation).toBe("elena");
  });
});

describe("isUnlocked", () => {
  it("always unlocks the first chapter", () => {
    expect(isUnlocked(createProgress(), ORDER, "c1")).toBe(true);
  });

  it("unlocks a chapter once the previous one is solved", () => {
    const progress = recordSolved(createProgress(), "c1", 80);
    expect(isUnlocked(progress, ORDER, "c2")).toBe(true);
    expect(isUnlocked(progress, ORDER, "c3")).toBe(false);
  });

  it("treats an unknown chapter as locked", () => {
    expect(isUnlocked(createProgress(), ORDER, "zzz")).toBe(false);
  });
});

describe("serialization", () => {
  it("round-trips a progress object", () => {
    const progress = recordAccusation(recordSolved(createProgress(), "c1", 80), "elena");
    expect(parseProgress(serializeProgress(progress))).toEqual(progress);
  });

  it.each(["", "not json", "null", '{"mode":"nope"}', '{"mode":"detective","chapters":5}'])(
    "falls back to a fresh progress for corrupt data %j",
    (raw) => {
      expect(parseProgress(raw)).toEqual(createProgress());
    },
  );
});

describe("ProgressRepository", () => {
  const memoryStorage = (): KeyValueStorage & { data: Map<string, string> } => {
    const data = new Map<string, string>();
    return {
      data,
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => void data.set(key, value),
    };
  };

  it("persists and reloads progress", () => {
    const storage = memoryStorage();
    new ProgressRepository(storage).save(recordSolved(createProgress(), "c1", 60));
    expect(new ProgressRepository(storage).load().chapters.c1.score).toBe(60);
  });

  it("survives a storage that throws", () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    const repository = new ProgressRepository(broken);
    expect(repository.load()).toEqual(createProgress());
    expect(() => repository.save(createProgress())).not.toThrow();
  });
});
