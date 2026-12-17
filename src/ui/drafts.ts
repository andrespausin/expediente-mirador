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
