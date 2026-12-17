const PREFIX = "expediente-mirador:draft:";
let scope = "default";

/** Los borradores pertenecen a la partida activa. */
export function setDraftScope(slotId: string): void {
  scope = slotId;
}

const keyFor = (slotId: string, id: string): string => `${PREFIX}${slotId}:${id}`;

/** Borra los borradores de una partida. */
export function clearDrafts(slotId: string): void {
  try {
    const prefix = `${PREFIX}${slotId}:`;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) localStorage.removeItem(key);
    }
  } catch {
    /* sin almacenamiento */
  }
}

export function loadDraft(id: string): string | null {
  try {
    return localStorage.getItem(keyFor(scope, id));
  } catch {
    return null;
  }
}

export function saveDraft(id: string, text: string): void {
  try {
    localStorage.setItem(keyFor(scope, id), text);
  } catch {
    /* storage unavailable: the draft just won't persist */
  }
}

const ASSIST_KEY = "expediente-mirador:assist";

/** Atajos de teclado SQL activados por defecto; el modo manual los oculta. */
export function loadAssist(): boolean {
  try {
    return localStorage.getItem(ASSIST_KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveAssist(on: boolean): void {
  try {
    localStorage.setItem(ASSIST_KEY, on ? "on" : "off");
  } catch {
    /* sin almacenamiento: la preferencia no persiste */
  }
}
