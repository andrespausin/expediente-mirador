import { ProgressRepository, LEGACY_PROGRESS_KEY, type KeyValueStorage } from "./progress";

export interface SlotInfo {
  id: string;
  name: string;
}

interface SlotsState {
  active: string;
  slots: SlotInfo[];
}

const SLOTS_KEY = "expediente-mirador:slots:v1";
const MAX_NAME_LENGTH = 24;

const defaultId = (): string => Math.random().toString(36).slice(2, 10);

const isSlot = (value: unknown): value is SlotInfo =>
  typeof value === "object" && value !== null &&
  typeof (value as SlotInfo).id === "string" && typeof (value as SlotInfo).name === "string";

/** Independent games ("partidas"), each with its own progress, kept in the browser. */
export class SaveSlots {
  private state: SlotsState;

  constructor(
    private readonly storage: KeyValueStorage,
    private readonly newId: () => string = defaultId,
  ) {
    this.state = this.load() ?? this.firstRun();
  }

  list(): SlotInfo[] {
    return [...this.state.slots];
  }

  activeId(): string {
    return this.state.active;
  }

  active(): SlotInfo {
    return this.state.slots.find((slot) => slot.id === this.state.active)!;
  }

  progressKey(id: string): string {
    return `expediente-mirador:progress:slot:${id}`;
  }

  create(name: string): SlotInfo {
    const slot = { id: this.newId(), name: this.cleanName(name) };
    this.state = { active: slot.id, slots: [...this.state.slots, slot] };
    this.persist();
    return slot;
  }

  select(id: string): void {
    if (!this.state.slots.some((slot) => slot.id === id)) return;
    this.state = { ...this.state, active: id };
    this.persist();
  }

  rename(id: string, name: string): void {
    this.state = { ...this.state, slots: this.state.slots.map((slot) => (slot.id === id ? { ...slot, name: this.cleanName(name) } : slot)) };
    this.persist();
  }

  remove(id: string): void {
    new ProgressRepository(this.storage, this.progressKey(id)).clear();
    const remaining = this.state.slots.filter((slot) => slot.id !== id);
    if (remaining.length === 0) {
      const fresh = { id: this.newId(), name: "Partida 1" };
      this.state = { active: fresh.id, slots: [fresh] };
    } else {
      this.state = { active: this.state.active === id ? remaining[0].id : this.state.active, slots: remaining };
    }
    this.persist();
  }

  private cleanName(name: string): string {
    const trimmed = name.trim().slice(0, MAX_NAME_LENGTH).trim();
    return trimmed || `Partida ${this.state.slots.length + 1}`;
  }

  private firstRun(): SlotsState {
    const first = { id: this.newId(), name: "Partida 1" };
    const legacy = this.safeGet(LEGACY_PROGRESS_KEY);
    if (legacy !== null) this.safeSet(this.progressKey(first.id), legacy);
    const state = { active: first.id, slots: [first] };
    this.state = state;
    this.persist();
    return state;
  }

  private load(): SlotsState | null {
    const raw = this.safeGet(SLOTS_KEY);
    if (raw === null) return null;
    try {
      const data: unknown = JSON.parse(raw);
      if (typeof data !== "object" || data === null) return null;
      const { active, slots } = data as Partial<SlotsState>;
      if (!Array.isArray(slots) || slots.length === 0 || !slots.every(isSlot)) return null;
      return { active: slots.some((s) => s.id === active) ? (active as string) : slots[0].id, slots };
    } catch {
      return null;
    }
  }

  private persist(): void {
    this.safeSet(SLOTS_KEY, JSON.stringify(this.state));
  }

  private safeGet(key: string): string | null {
    try {
      return this.storage.getItem(key);
    } catch {
      return null;
    }
  }

  private safeSet(key: string, value: string): void {
    try {
      this.storage.setItem(key, value);
    } catch {
      /* sin almacenamiento: las partidas no persisten */
    }
  }
}
