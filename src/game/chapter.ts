export type LessonBlock = { kind: "text"; text: string } | { kind: "code"; sql: string };

export type SuspectStatus = "sospechoso" | "descartado" | "clave";

export interface SuspectUpdate {
  suspectId: string;
  status: SuspectStatus;
  note: string;
}

export interface Finding {
  headline: string;
  story: string;
  updates: SuspectUpdate[];
}

export interface TechniqueBonus {
  label: string;
  pattern: RegExp;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  concept: string;
  lesson: LessonBlock[];
  mission: string;
  /** Teacher's query: defines the expected result on the real and the variant database. */
  solution: string;
  ordered: boolean;
  /** SQL applied on top of the case database to build the "twin" used to catch hardcoded answers. */
  variantPatch: string;
  hints: readonly [string, string, string];
  bonus?: TechniqueBonus;
  debrief: string;
  finding: Finding;
}
