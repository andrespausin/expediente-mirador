import type { Progress, ProgressRepository } from "../domain/progress";

type Listener = (progress: Progress) => void;

/** Single source of truth for the player's progress; every change is saved. */
export class GameStore {
  private current: Progress;
  private readonly listeners = new Set<Listener>();

  constructor(private readonly repository: ProgressRepository) {
    this.current = repository.load();
  }

  get state(): Progress {
    return this.current;
  }

  update(change: (progress: Progress) => Progress): Progress {
    this.current = change(this.current);
    this.repository.save(this.current);
    this.listeners.forEach((listener) => listener(this.current));
    return this.current;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
