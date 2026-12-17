import { describe, expect, it, vi } from "vitest";
import { ProgressRepository, recordSolved, type KeyValueStorage } from "../domain/progress";
import { GameStore } from "./gameStore";

const memory = (): KeyValueStorage => {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe("GameStore", () => {
  it("applies changes, persists them and returns the new state", () => {
    const storage = memory();
    const store = new GameStore(new ProgressRepository(storage));
    const next = store.update((p) => recordSolved(p, "c1", 80));
    expect(next.chapters.c1.score).toBe(80);
    expect(new GameStore(new ProgressRepository(storage)).state.chapters.c1.score).toBe(80);
  });

  it("notifies subscribers after every change and lets them unsubscribe", () => {
    const store = new GameStore(new ProgressRepository(memory()));
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.update((p) => recordSolved(p, "c1", 10));
    unsubscribe();
    store.update((p) => recordSolved(p, "c2", 10));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
