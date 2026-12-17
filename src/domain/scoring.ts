export type Mode = "aprendiz" | "detective" | "comisario";

export const MODES: readonly Mode[] = ["aprendiz", "detective", "comisario"];

export interface HintPolicy {
  enabled: boolean;
  penalties: readonly number[];
}

const BASE_SCORE = 100;
const MINIMUM_SCORE = 20;
const FAILED_ATTEMPT_PENALTY = 3;
const MAX_ATTEMPT_PENALTY = 30;
const TECHNIQUE_BONUS = 25;

const MULTIPLIER: Record<Mode, number> = { aprendiz: 0.5, detective: 1, comisario: 1.5 };

const HINT_POLICY: Record<Mode, HintPolicy> = {
  aprendiz: { enabled: true, penalties: [0, 0, 0] },
  detective: { enabled: true, penalties: [10, 20, 35] },
  comisario: { enabled: false, penalties: [] },
};

export const hintPolicyFor = (mode: Mode): HintPolicy => HINT_POLICY[mode];

export interface ScoreInput {
  mode: Mode;
  failedAttempts: number;
  hintsUsed: number;
  techniqueBonus: boolean;
}

function hintPenalty(mode: Mode, hintsUsed: number): number {
  return hintPolicyFor(mode)
    .penalties.slice(0, hintsUsed)
    .reduce((sum, penalty) => sum + penalty, 0);
}

export function calculateChapterScore(input: ScoreInput): number {
  const attemptPenalty = Math.min(input.failedAttempts * FAILED_ATTEMPT_PENALTY, MAX_ATTEMPT_PENALTY);
  const raw = BASE_SCORE - hintPenalty(input.mode, input.hintsUsed) - attemptPenalty;
  const bonus = input.techniqueBonus ? TECHNIQUE_BONUS : 0;
  return Math.round((Math.max(MINIMUM_SCORE, raw) + bonus) * MULTIPLIER[input.mode]);
}

const RANKS: ReadonlyArray<readonly [number, string]> = [
  [900, "Comisario"],
  [500, "Inspector"],
  [200, "Agente"],
  [0, "Novato"],
];

export function rankFor(totalScore: number): string {
  return RANKS.find(([threshold]) => totalScore >= threshold)![1];
}
