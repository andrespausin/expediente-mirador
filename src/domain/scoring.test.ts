import { describe, expect, it } from "vitest";
import { calculateChapterScore, hintPolicyFor, rankFor } from "./scoring";

const clean = { failedAttempts: 0, hintsUsed: 0, techniqueBonus: false };

describe("calculateChapterScore", () => {
  it("gives 100 points to a flawless detective", () => {
    expect(calculateChapterScore({ mode: "detective", ...clean })).toBe(100);
  });

  it("charges cumulative penalties for every hint tier opened", () => {
    expect(calculateChapterScore({ mode: "detective", ...clean, hintsUsed: 1 })).toBe(90);
    expect(calculateChapterScore({ mode: "detective", ...clean, hintsUsed: 2 })).toBe(70);
    expect(calculateChapterScore({ mode: "detective", ...clean, hintsUsed: 3 })).toBe(35);
  });

  it("charges 3 points per failed attempt, up to 30", () => {
    expect(calculateChapterScore({ mode: "detective", ...clean, failedAttempts: 4 })).toBe(88);
    expect(calculateChapterScore({ mode: "detective", ...clean, failedAttempts: 50 })).toBe(70);
  });

  it("never drops a solved chapter below 20 points before the multiplier", () => {
    const score = calculateChapterScore({ mode: "detective", failedAttempts: 50, hintsUsed: 3, techniqueBonus: false });
    expect(score).toBe(20);
  });

  it("adds 25 points for the technique bonus", () => {
    expect(calculateChapterScore({ mode: "detective", ...clean, techniqueBonus: true })).toBe(125);
  });

  it("scales by difficulty", () => {
    expect(calculateChapterScore({ mode: "aprendiz", ...clean })).toBe(50);
    expect(calculateChapterScore({ mode: "comisario", ...clean })).toBe(150);
  });
});

describe("hintPolicyFor", () => {
  it("makes hints free for apprentices", () => {
    expect(hintPolicyFor("aprendiz")).toEqual({ enabled: true, penalties: [0, 0, 0] });
  });
  it("charges detectives", () => {
    expect(hintPolicyFor("detective")).toEqual({ enabled: true, penalties: [10, 20, 35] });
  });
  it("forbids hints for commissioners", () => {
    expect(hintPolicyFor("comisario").enabled).toBe(false);
  });
});

describe("rankFor", () => {
  it.each([
    [0, "Novato"],
    [199, "Novato"],
    [200, "Agente"],
    [500, "Inspector"],
    [900, "Comisario"],
    [5000, "Comisario"],
  ])("ranks %i points as %s", (points, rank) => {
    expect(rankFor(points)).toBe(rank);
  });
});
