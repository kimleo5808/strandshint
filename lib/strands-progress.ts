/**
 * Client-side localStorage persistence for playable Strands puzzles.
 * Tracks found theme words, spangram, hint usage, solve order, and completion
 * per puzzle date so players can work through the entire free archive.
 */

import type { StrandsPuzzle } from "@/types/strands";

const STORAGE_KEY = "strandshint:progress:v1";
export const PROGRESS_EVENT = "strandshint:progress-updated";

export type SolveEvent = "theme" | "spangram" | "hint";

export interface StrandsPuzzleProgress {
  foundWords: string[];
  hintsUsed: number;
  hintCharge: number;
  foundNonThemeWords: string[];
  solveOrder: SolveEvent[];
  completed: boolean;
  updatedAt: string;
}

export type StrandsProgressMap = Record<string, StrandsPuzzleProgress>;

export function createEmptyProgress(): StrandsPuzzleProgress {
  return {
    foundWords: [],
    hintsUsed: 0,
    hintCharge: 0,
    foundNonThemeWords: [],
    solveOrder: [],
    completed: false,
    updatedAt: "",
  };
}

export function loadAllProgress(): StrandsProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as StrandsProgressMap) : {};
  } catch {
    return {};
  }
}

export function loadPuzzleProgress(printDate: string): StrandsPuzzleProgress {
  const all = loadAllProgress();
  return all[printDate] || createEmptyProgress();
}

export function savePuzzleProgress(
  printDate: string,
  progress: StrandsPuzzleProgress
): void {
  if (typeof window === "undefined") return;
  try {
    const all = loadAllProgress();
    all[printDate] = {
      ...progress,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { printDate } }));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function clearPuzzleProgress(printDate: string): void {
  if (typeof window === "undefined") return;
  try {
    const all = loadAllProgress();
    delete all[printDate];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { printDate } }));
  } catch {
    // Ignore storage errors
  }
}

export function buildShareText(
  puzzle: StrandsPuzzle,
  progress: StrandsPuzzleProgress
): string {
  const emojis = progress.solveOrder.map((ev) => {
    if (ev === "spangram") return "🟡";
    if (ev === "hint") return "💡";
    return "🔵";
  });

  const rows: string[] = [];
  for (let i = 0; i < emojis.length; i += 4) {
    rows.push(emojis.slice(i, i + 4).join(""));
  }

  return [
    `Strands #${puzzle.id}`,
    `“${puzzle.clue}”`,
    ...rows,
    `Play free archive: https://strandshint.app/strands-hint/${puzzle.printDate}`,
  ].join("\n");
}
