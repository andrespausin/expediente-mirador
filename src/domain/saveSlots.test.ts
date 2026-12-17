import { describe, expect, it } from "vitest";
import { ProgressRepository, createProgress, recordSolved, type KeyValueStorage } from "./progress";
import { SaveSlots } from "./saveSlots";

const memoryStorage = (): KeyValueStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
};

const counterIds = () => {
  let n = 0;
  return () => `s${++n}`;
};

const repoFor = (storage: KeyValueStorage, slots: SaveSlots, id: string) => new ProgressRepository(storage, slots.progressKey(id));

describe("SaveSlots", () => {
  it("starts with one default game", () => {
    const slots = new SaveSlots(memoryStorage(), counterIds());
    expect(slots.list()).toHaveLength(1);
    expect(slots.active().name).toBe("Partida 1");
  });

  it("adopts progress saved before slots existed into the first game", () => {
    const storage = memoryStorage();
    new ProgressRepository(storage).save(recordSolved(createProgress(), "c1", 70));
    const slots = new SaveSlots(storage, counterIds());
    expect(repoFor(storage, slots, slots.activeId()).load().chapters.c1.score).toBe(70);
  });

  it("creates a new game, activates it and keeps progress separate", () => {
    const storage = memoryStorage();
    const slots = new SaveSlots(storage, counterIds());
    const first = slots.activeId();
    repoFor(storage, slots, first).save(recordSolved(createProgress(), "c1", 50));
    const second = slots.create("Con Ana");
    expect(slots.activeId()).toBe(second.id);
    expect(second.name).toBe("Con Ana");
    expect(repoFor(storage, slots, second.id).load().chapters.c1).toBeUndefined();
    expect(repoFor(storage, slots, first).load().chapters.c1.score).toBe(50);
  });

  it("remembers games and the active one across sessions", () => {
    const storage = memoryStorage();
    const slots = new SaveSlots(storage, counterIds());
    const second = slots.create("Otra");
    const reopened = new SaveSlots(storage, counterIds());
    expect(reopened.list().map((s) => s.name)).toEqual(["Partida 1", "Otra"]);
    expect(reopened.activeId()).toBe(second.id);
  });

  it("names unnamed or oversized games sensibly", () => {
    const slots = new SaveSlots(memoryStorage(), counterIds());
    expect(slots.create("   ").name).toBe("Partida 2");
    expect(slots.create("x".repeat(80)).name).toHaveLength(24);
  });

  it("switches and renames games, ignoring unknown ids", () => {
    const slots = new SaveSlots(memoryStorage(), counterIds());
    const first = slots.activeId();
    const second = slots.create("B");
    slots.select(first);
    expect(slots.activeId()).toBe(first);
    slots.select("nope");
    expect(slots.activeId()).toBe(first);
    slots.rename(second.id, "  Nueva  ");
    expect(slots.list().find((s) => s.id === second.id)?.name).toBe("Nueva");
  });

  it("deletes a game together with its progress and falls back to another", () => {
    const storage = memoryStorage();
    const slots = new SaveSlots(storage, counterIds());
    const first = slots.activeId();
    const second = slots.create("B");
    repoFor(storage, slots, second.id).save(recordSolved(createProgress(), "c1", 40));
    slots.remove(second.id);
    expect(slots.list().map((s) => s.id)).toEqual([first]);
    expect(slots.activeId()).toBe(first);
    expect(repoFor(storage, slots, second.id).load()).toEqual(createProgress());
  });

  it("never runs out of games: deleting the last one leaves a fresh one", () => {
    const storage = memoryStorage();
    const slots = new SaveSlots(storage, counterIds());
    const only = slots.activeId();
    repoFor(storage, slots, only).save(recordSolved(createProgress(), "c1", 90));
    slots.remove(only);
    expect(slots.list()).toHaveLength(1);
    expect(repoFor(storage, slots, slots.activeId()).load()).toEqual(createProgress());
  });

  it("recovers from corrupt stored data", () => {
    const storage = memoryStorage();
    storage.setItem("expediente-mirador:slots:v1", "{not json");
    const slots = new SaveSlots(storage, counterIds());
    expect(slots.list()).toHaveLength(1);
  });
});

describe("ProgressRepository.clear", () => {
  it("erases saved progress", () => {
    const storage = memoryStorage();
    const repo = new ProgressRepository(storage, "k");
    repo.save(recordSolved(createProgress(), "c1", 10));
    repo.clear();
    expect(repo.load()).toEqual(createProgress());
  });
});
