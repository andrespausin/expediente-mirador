/** Edits SQL text the way a person tapping shortcut chips expects, without a keyboard. */
export interface Vocabulary {
  /** Table and column names, lower-case. */
  identifiers: ReadonlySet<string>;
}

export interface Edit {
  value: string;
  caret: number;
}

const TRAILING_PUNCTUATION = new Set([",", ";"]);
const ORDER_DIRECTION = /^(asc|desc)$/i;

const needsLeadingSpace = (before: string): boolean => before.length > 0 && !/[\s(]$/.test(before);

const previousToken = (before: string): string | undefined => before.match(/([A-Za-z_][A-Za-z0-9_]*|\S)\s*$/)?.[1];

function wantsComma(before: string, chip: string, vocab: Vocabulary): boolean {
  if (!vocab.identifiers.has(chip.toLowerCase())) return false;
  const previous = previousToken(before);
  if (previous === undefined) return false;
  return previous === ")" || ORDER_DIRECTION.test(previous) || vocab.identifiers.has(previous.toLowerCase());
}

export function insertChip(value: string, start: number, end: number, chip: string, vocab: Vocabulary): Edit {
  const before = value.slice(0, start);
  const after = value.slice(end);

  if (TRAILING_PUNCTUATION.has(chip)) {
    const head = before.replace(/\s+$/, "");
    const text = `${chip} `;
    return { value: head + text + after, caret: head.length + text.length };
  }

  const lead = needsLeadingSpace(before) ? " " : "";

  if (chip.endsWith("()")) {
    return { value: `${before}${lead}${chip}${after}`, caret: start + lead.length + chip.length - 1 };
  }
  if (chip === "'") {
    return { value: `${before}${lead}'${after}`, caret: start + lead.length + 1 };
  }

  const comma = wantsComma(before, chip, vocab);
  const head = comma ? before.replace(/\s+$/, "") : before;
  const separator = comma ? ", " : lead;
  const trailing = after.startsWith(" ") ? "" : " ";
  const text = `${separator}${chip}${trailing}`;
  return { value: head + text + after, caret: head.length + separator.length + chip.length + 1 };
}

export function backspaceToken(value: string, start: number, end: number): Edit {
  if (start !== end) return { value: value.slice(0, start) + value.slice(end), caret: start };
  const before = value.slice(0, start);
  const trimmed = before.replace(/\s+$/, "");
  const token = trimmed.match(/([A-Za-z0-9_]+|[^\sA-Za-z0-9_])$/);
  if (!token) return { value: value.slice(end), caret: 0 };
  const kept = trimmed.slice(0, trimmed.length - token[1].length);
  return { value: kept + value.slice(end), caret: kept.length };
}
