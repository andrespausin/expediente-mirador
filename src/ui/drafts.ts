const PREFIX = "expediente-mirador:draft:";

export function loadDraft(id: string): string | null {
  try {
    return localStorage.getItem(PREFIX + id);
  } catch {
    return null;
  }
}

export function saveDraft(id: string, text: string): void {
  try {
    localStorage.setItem(PREFIX + id, text);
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
