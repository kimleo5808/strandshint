"use client";

import type { StrandsPuzzle } from "@/types/strands";
import { track } from "@/lib/track";
import {
  buildShareText,
  clearPuzzleProgress,
  createEmptyProgress,
  loadPuzzleProgress,
  savePuzzleProgress,
  type StrandsPuzzleProgress,
} from "@/lib/strands-progress";
import {
  Check,
  Eye,
  EyeOff,
  Gamepad2,
  Lightbulb,
  RotateCcw,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

/**
 * Interactive 6×8 NYT Strands letter grid.
 *
 * - `showAnswers`: static solved view with colored tiles and connecting paths
 * - `interactive`: full playable board (drag, touch-swipe, or tap adjacent
 *   letters to find theme words & Spangram, earn in-game hints, persist
 *   progress locally, and share emoji results) PLUS a one-click toggle to
 *   Reveal Mode for inspecting individual word positions.
 */

interface StrandsGridProps {
  puzzle: StrandsPuzzle;
  showAnswers?: boolean;
  /** Enable playable board + reveal-mode toggle */
  interactive?: boolean;
  /** Use fixed dark slate palette (for the dark homepage section) */
  onDark?: boolean;
}

type Coord = [number, number];
type GridMode = "play" | "reveal";

interface FeedbackState {
  text: string;
  tone: "neutral" | "theme" | "spangram" | "hint" | "error";
}

function coordKey(r: number, c: number): string {
  return `${r}-${c}`;
}

function isAdjacent(a: Coord, b: Coord): boolean {
  const dr = Math.abs(a[0] - b[0]);
  const dc = Math.abs(a[1] - b[1]);
  return (dr <= 1 && dc <= 1) && !(dr === 0 && dc === 0);
}

/** Build a lookup: "row-col" → { type, word } */
function buildCellMap(puzzle: StrandsPuzzle) {
  const map: Record<string, { type: "theme" | "spangram"; word: string }> = {};

  for (const coord of puzzle.spangramCoords) {
    map[coordKey(coord[0], coord[1])] = {
      type: "spangram",
      word: puzzle.spangram,
    };
  }

  for (const [word, coords] of Object.entries(puzzle.themeCoords)) {
    for (const coord of coords) {
      map[coordKey(coord[0], coord[1])] = { type: "theme", word };
    }
  }

  return map;
}

/** Build SVG polyline points in a 600×800 coordinate space for a 6×8 grid */
function coordsToPolyline(coords: Coord[], numCols: number, numRows: number): string {
  const cellW = 600 / numCols;
  const cellH = 800 / numRows;
  return coords
    .map(([r, c]) => `${(c + 0.5) * cellW},${(r + 0.5) * cellH}`)
    .join(" ");
}

function normalizeWord(word: string): string {
  return word.toUpperCase().replace(/[^A-Z]/g, "");
}

function looksLikePlausibleWord(word: string): boolean {
  if (word.length < 4) return false;
  // Require at least one vowel/Y and not all identical letters
  if (!/[AEIOUY]/.test(word)) return false;
  if (/^(.)\1+$/.test(word)) return false;
  return true;
}

export function StrandsGrid({
  puzzle,
  showAnswers = false,
  interactive = false,
  onDark = false,
}: StrandsGridProps) {
  const numRows = puzzle.startingBoard.length || 8;
  const numCols = puzzle.startingBoard[0]?.length || 6;

  const cellMap = useMemo(() => buildCellMap(puzzle), [puzzle]);
  const allTargets = useMemo(
    () => [puzzle.spangram, ...puzzle.themeWords],
    [puzzle.spangram, puzzle.themeWords]
  );

  // Mode toggle (only used when interactive=true)
  const [mode, setMode] = useState<GridMode>("play");

  // Reveal-mode state
  const [revealedWords, setRevealedWords] = useState<Set<string>>(new Set());

  // Play-mode state
  const [progress, setProgress] = useState<StrandsPuzzleProgress>(createEmptyProgress);
  const [hydrated, setHydrated] = useState(false);
  const [activePath, setActivePath] = useState<Coord[]>([]);
  const [activeHintWord, setActiveHintWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const isDraggingRef = useRef(false);
  const didDragMoveRef = useRef(false);
  const pathRef = useRef<Coord[]>([]);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load saved progress on mount or when puzzle changes
  useEffect(() => {
    if (!interactive || showAnswers) return;
    const saved = loadPuzzleProgress(puzzle.printDate);
    setProgress(saved);
    setActivePath([]);
    pathRef.current = [];
    setActiveHintWord(null);
    setFeedback(null);
    setHydrated(true);
  }, [interactive, showAnswers, puzzle.printDate]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const flashFeedback = useCallback((next: FeedbackState) => {
    setFeedback(next);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 2400);
  }, []);

  const foundSet = useMemo(() => new Set(progress.foundWords), [progress.foundWords]);
  const totalThemeWords = puzzle.themeWords.length;
  const foundThemeCount = useMemo(
    () => puzzle.themeWords.filter((w) => foundSet.has(w)).length,
    [puzzle.themeWords, foundSet]
  );
  const spangramFound = foundSet.has(puzzle.spangram);
  const isCompleted =
    progress.completed || (spangramFound && foundThemeCount === totalThemeWords);

  // Build map of cells locked by already-found words in Play mode
  const lockedCells = useMemo(() => {
    const map: Record<string, "theme" | "spangram"> = {};
    if (spangramFound) {
      for (const [r, c] of puzzle.spangramCoords) {
        map[coordKey(r, c)] = "spangram";
      }
    }
    for (const word of puzzle.themeWords) {
      if (foundSet.has(word)) {
        for (const [r, c] of puzzle.themeCoords[word] || []) {
          map[coordKey(r, c)] = "theme";
        }
      }
    }
    return map;
  }, [foundSet, puzzle.spangramCoords, puzzle.themeCoords, puzzle.themeWords, spangramFound]);

  // Cells highlighted by an active in-game hint
  const hintCellSet = useMemo(() => {
    const set = new Set<string>();
    if (!activeHintWord || foundSet.has(activeHintWord)) return set;
    const coords =
      activeHintWord === puzzle.spangram
        ? puzzle.spangramCoords
        : puzzle.themeCoords[activeHintWord] || [];
    for (const [r, c] of coords) {
      set.add(coordKey(r, c));
    }
    return set;
  }, [activeHintWord, foundSet, puzzle.spangram, puzzle.spangramCoords, puzzle.themeCoords]);

  const activeWordText = useMemo(
    () =>
      activePath
        .map(([r, c]) => puzzle.startingBoard[r]?.[c] || "")
        .join("")
        .toUpperCase(),
    [activePath, puzzle.startingBoard]
  );

  const activePathSet = useMemo(
    () => new Set(activePath.map(([r, c]) => coordKey(r, c))),
    [activePath]
  );

  const updatePath = useCallback((next: Coord[]) => {
    pathRef.current = next;
    setActivePath(next);
  }, []);

  const persistProgress = useCallback(
    (next: StrandsPuzzleProgress) => {
      setProgress(next);
      savePuzzleProgress(puzzle.printDate, next);
    },
    [puzzle.printDate]
  );

  const submitPath = useCallback(
    (coords: Coord[]) => {
      if (coords.length === 0) return;

      const spelled = coords
        .map(([r, c]) => puzzle.startingBoard[r]?.[c] || "")
        .join("")
        .toUpperCase();

      updatePath([]);

      if (spelled.length < 4) {
        flashFeedback({ text: "Too short — connect at least 4 letters", tone: "error" });
        return;
      }

      const normSpelled = normalizeWord(spelled);
      const normSpangram = normalizeWord(puzzle.spangram);

      // Check Spangram
      if (normSpelled === normSpangram && !foundSet.has(puzzle.spangram)) {
        const nextFound = [...progress.foundWords, puzzle.spangram];
        const nextCompleted = allTargets.every((t) => nextFound.includes(t));
        const next: StrandsPuzzleProgress = {
          ...progress,
          foundWords: nextFound,
          solveOrder: [...progress.solveOrder, "spangram"],
          completed: nextCompleted,
          updatedAt: new Date().toISOString(),
        };
        persistProgress(next);
        track("strands_board_word_found", {
          puzzle_id: puzzle.id,
          word_type: "spangram",
          found_count: nextFound.length,
        });
        if (nextCompleted) {
          track("strands_board_completed", {
            puzzle_id: puzzle.id,
            hints_used: next.hintsUsed,
          });
        }
        if (activeHintWord === puzzle.spangram) setActiveHintWord(null);
        flashFeedback({
          text: nextCompleted
            ? `Puzzle solved! Spangram: ${puzzle.spangram}`
            : `Spangram found! ${puzzle.spangram}`,
          tone: "spangram",
        });
        return;
      }

      // Check Theme Words
      const matchedTheme = puzzle.themeWords.find(
        (w) => normalizeWord(w) === normSpelled && !foundSet.has(w)
      );
      if (matchedTheme) {
        const nextFound = [...progress.foundWords, matchedTheme];
        const nextCompleted = allTargets.every((t) => nextFound.includes(t));
        const next: StrandsPuzzleProgress = {
          ...progress,
          foundWords: nextFound,
          solveOrder: [...progress.solveOrder, "theme"],
          completed: nextCompleted,
          updatedAt: new Date().toISOString(),
        };
        persistProgress(next);
        track("strands_board_word_found", {
          puzzle_id: puzzle.id,
          word_type: "theme",
          found_count: nextFound.length,
        });
        if (nextCompleted) {
          track("strands_board_completed", {
            puzzle_id: puzzle.id,
            hints_used: next.hintsUsed,
          });
        }
        if (activeHintWord === matchedTheme) setActiveHintWord(null);
        flashFeedback({
          text: nextCompleted
            ? `Puzzle solved! Final word: ${matchedTheme}`
            : `Theme word! ${matchedTheme}`,
          tone: "theme",
        });
        return;
      }

      // Already found target?
      if (
        normSpelled === normSpangram ||
        puzzle.themeWords.some((w) => normalizeWord(w) === normSpelled)
      ) {
        flashFeedback({ text: `${spelled} is already found`, tone: "neutral" });
        return;
      }

      // Non-theme word → charge hint meter (3 words = 1 hint)
      if (progress.foundNonThemeWords.includes(normSpelled)) {
        flashFeedback({ text: `Already tried ${spelled}`, tone: "neutral" });
        return;
      }

      if (looksLikePlausibleWord(normSpelled)) {
        const nextCharge = Math.min(3, progress.hintCharge + 1);
        const next: StrandsPuzzleProgress = {
          ...progress,
          hintCharge: nextCharge,
          foundNonThemeWords: [...progress.foundNonThemeWords, normSpelled],
          updatedAt: new Date().toISOString(),
        };
        persistProgress(next);
        flashFeedback({
          text:
            nextCharge >= 3
              ? "Hint ready! Tap Hint below to highlight a theme word"
              : `Not a theme word — hint meter ${nextCharge}/3`,
          tone: "neutral",
        });
      } else {
        flashFeedback({ text: `${spelled} is not in the theme`, tone: "error" });
      }
    },
    [
      activeHintWord,
      allTargets,
      flashFeedback,
      foundSet,
      persistProgress,
      progress,
      puzzle.id,
      puzzle.spangram,
      puzzle.startingBoard,
      puzzle.themeWords,
      updatePath,
    ]
  );

  // Pointer interaction handlers for drag / touch-swipe / tap
  const handleCellPointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    r: number,
    c: number
  ) => {
    if (showAnswers || !interactive || mode !== "play" || isCompleted) return;
    if (lockedCells[coordKey(r, c)]) return;

    e.preventDefault();
    isDraggingRef.current = true;
    didDragMoveRef.current = false;

    const current = pathRef.current;

    // Tap mode support: if user already built a path via taps
    if (current.length > 0) {
      const last = current[current.length - 1];
      // Tapping the last selected cell submits the word
      if (last[0] === r && last[1] === c) {
        isDraggingRef.current = false;
        submitPath(current);
        return;
      }
      // Tapping the second-to-last cell steps back one letter
      if (current.length >= 2) {
        const prev = current[current.length - 2];
        if (prev[0] === r && prev[1] === c) {
          isDraggingRef.current = false;
          updatePath(current.slice(0, -1));
          return;
        }
      }
      // Tapping an adjacent unused cell extends the tapped word
      if (
        isAdjacent(last, [r, c]) &&
        !current.some(([pr, pc]) => pr === r && pc === c)
      ) {
        updatePath([...current, [r, c]]);
        return;
      }
    }

    // Start a fresh path from this cell
    updatePath([[r, c]]);
  };

  const handleGridPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || mode !== "play") return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cellBtn = el?.closest<HTMLElement>("[data-strands-cell]");
    if (!cellBtn) return;

    const r = Number(cellBtn.dataset.row);
    const c = Number(cellBtn.dataset.col);
    if (Number.isNaN(r) || Number.isNaN(c)) return;
    if (lockedCells[coordKey(r, c)]) return;

    const current = pathRef.current;
    if (current.length === 0) return;

    const last = current[current.length - 1];
    if (last[0] === r && last[1] === c) return;

    // Dragging back onto the previous cell undoes the last step
    if (current.length >= 2) {
      const prev = current[current.length - 2];
      if (prev[0] === r && prev[1] === c) {
        didDragMoveRef.current = true;
        updatePath(current.slice(0, -1));
        return;
      }
    }

    if (
      isAdjacent(last, [r, c]) &&
      !current.some(([pr, pc]) => pr === r && pc === c)
    ) {
      didDragMoveRef.current = true;
      updatePath([...current, [r, c]]);
    }
  };

  const handlePointerFinish = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    const current = pathRef.current;
    // If user dragged across 4+ letters, submit immediately on release
    if (didDragMoveRef.current && current.length >= 4) {
      submitPath(current);
    } else if (didDragMoveRef.current && current.length > 1 && current.length < 4) {
      // Short drag — inform and clear
      submitPath(current);
    }
    // Single tap without drag leaves the cell selected for tap-by-tap building
  }, [submitPath]);

  useEffect(() => {
    if (!interactive || showAnswers) return;
    const onWindowUp = () => handlePointerFinish();
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    return () => {
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }, [interactive, showAnswers, handlePointerFinish]);

  const handleUseHint = () => {
    if (isCompleted) return;
    const remainingTheme = puzzle.themeWords.filter((w) => !foundSet.has(w));
    const target = remainingTheme[0] || (!spangramFound ? puzzle.spangram : null);
    if (!target) return;

    setActiveHintWord(target);
    const next: StrandsPuzzleProgress = {
      ...progress,
      hintsUsed: progress.hintsUsed + 1,
      hintCharge: 0,
      solveOrder: [...progress.solveOrder, "hint"],
      updatedAt: new Date().toISOString(),
    };
    persistProgress(next);
    flashFeedback({
      text: `Hint active! Letters for a ${target.length}-letter word are ringed on the board`,
      tone: "hint",
    });
  };

  const handleResetBoard = () => {
    clearPuzzleProgress(puzzle.printDate);
    setProgress(createEmptyProgress());
    updatePath([]);
    setActiveHintWord(null);
    setFeedback({ text: "Board reset — good luck!", tone: "neutral" });
  };

  const handleShareResult = async () => {
    const text = buildShareText(puzzle, progress);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      flashFeedback({ text: "Could not access clipboard", tone: "error" });
    }
  };

  // Reveal-mode toggle helper
  const toggleWord = (word: string) => {
    setRevealedWords((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });
  };

  // Collect SVG paths to draw behind the letters
  const svgPaths = useMemo(() => {
    const paths: { key: string; points: string; stroke: string; opacity?: number }[] = [];

    if (showAnswers || (interactive && mode === "reveal")) {
      if (showAnswers || revealedWords.has(puzzle.spangram)) {
        if (puzzle.spangramCoords.length > 1) {
          paths.push({
            key: "spangram",
            points: coordsToPolyline(puzzle.spangramCoords, numCols, numRows),
            stroke: "#f59e0b",
            opacity: 0.7,
          });
        }
      }
      for (const [word, coords] of Object.entries(puzzle.themeCoords)) {
        if ((showAnswers || revealedWords.has(word)) && coords.length > 1) {
          paths.push({
            key: `theme-${word}`,
            points: coordsToPolyline(coords, numCols, numRows),
            stroke: "#3b82f6",
            opacity: 0.6,
          });
        }
      }
      return paths;
    }

    // Play mode paths
    if (spangramFound && puzzle.spangramCoords.length > 1) {
      paths.push({
        key: "play-spangram",
        points: coordsToPolyline(puzzle.spangramCoords, numCols, numRows),
        stroke: "#f59e0b",
        opacity: 0.75,
      });
    }
    for (const word of puzzle.themeWords) {
      if (foundSet.has(word)) {
        const coords = puzzle.themeCoords[word] || [];
        if (coords.length > 1) {
          paths.push({
            key: `play-theme-${word}`,
            points: coordsToPolyline(coords, numCols, numRows),
            stroke: "#3b82f6",
            opacity: 0.65,
          });
        }
      }
    }
    if (activePath.length > 1) {
      paths.push({
        key: "active-drag",
        points: coordsToPolyline(activePath, numCols, numRows),
        stroke: "#94a3b8",
        opacity: 0.85,
      });
    }
    return paths;
  }, [
    activePath,
    foundSet,
    interactive,
    mode,
    numCols,
    numRows,
    puzzle.spangram,
    puzzle.spangramCoords,
    puzzle.themeCoords,
    puzzle.themeWords,
    revealedWords,
    showAnswers,
    spangramFound,
  ]);

  const hintReady = progress.hintCharge >= 3 || progress.foundWords.length >= 0;
  const isPlayMode = interactive && !showAnswers && mode === "play";

  return (
    <div className="mx-auto w-full max-w-sm">
      {/* Mode switcher for interactive boards */}
      {interactive && !showAnswers && (
        <div className="mb-4 flex items-center justify-center">
          <div
            role="tablist"
            aria-label="Board mode"
            className={`inline-flex rounded-xl border p-1 text-xs font-semibold ${
              onDark
                ? "border-slate-700 bg-slate-800/80"
                : "border-border/60 bg-muted/60"
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "play"}
              onClick={() => setMode("play")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition-all ${
                mode === "play"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : onDark
                    ? "text-slate-300 hover:text-white"
                    : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
              Play Board
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "reveal"}
              onClick={() => {
                updatePath([]);
                setMode("reveal");
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 transition-all ${
                mode === "reveal"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : onDark
                    ? "text-slate-300 hover:text-white"
                    : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Reveal Words
            </button>
          </div>
        </div>
      )}

      {/* Play-mode live word preview + feedback banner */}
      {isPlayMode && (
        <div className="mb-3 min-h-[2.25rem] flex items-center justify-center">
          {activeWordText ? (
            <span className="rounded-lg bg-slate-700/90 px-3.5 py-1 font-mono text-base font-bold tracking-[0.18em] text-white shadow-sm">
              {activeWordText}
            </span>
          ) : feedback ? (
            <span
              role="status"
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                feedback.tone === "spangram"
                  ? "bg-strands-spangram text-amber-950"
                  : feedback.tone === "theme"
                    ? "bg-strands-theme text-white"
                    : feedback.tone === "hint"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : feedback.tone === "error"
                        ? "bg-rose-500/15 text-rose-400"
                        : "bg-muted text-muted-foreground"
              }`}
            >
              {feedback.text}
            </span>
          ) : (
            <span className={`text-xs ${onDark ? "text-slate-400" : "text-muted-foreground"}`}>
              {isCompleted
                ? "All words found — puzzle complete!"
                : "Drag or tap adjacent letters to form words"}
            </span>
          )}
        </div>
      )}

      {/* 6×8 Letter Grid with SVG connection lines */}
      <div
        className={`relative mx-auto w-full max-w-xs select-none ${
          isPlayMode ? "touch-none" : ""
        }`}
        onPointerMove={isPlayMode ? handleGridPointerMove : undefined}
      >
        {/* SVG path overlay behind cells */}
        {svgPaths.length > 0 && (
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full z-0"
          >
            {svgPaths.map((p) => (
              <polyline
                key={p.key}
                points={p.points}
                fill="none"
                stroke={p.stroke}
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={p.opacity ?? 0.7}
              />
            ))}
          </svg>
        )}

        <div className="relative z-10 grid grid-cols-6 gap-1.5">
          {puzzle.startingBoard.map((row, rowIdx) =>
            row.split("").map((letter, colIdx) => {
              const key = coordKey(rowIdx, colIdx);
              const cell = cellMap[key];

              let tileClass = onDark
                ? "bg-slate-800/90 text-slate-100 border border-slate-700/70"
                : "bg-strands-grid text-foreground";

              if (showAnswers) {
                if (cell?.type === "spangram") {
                  tileClass = "bg-strands-spangram text-amber-950 shadow-sm";
                } else if (cell?.type === "theme") {
                  tileClass = "bg-strands-theme text-white shadow-sm";
                }
              } else if (interactive && mode === "reveal") {
                const highlighted = cell ? revealedWords.has(cell.word) : false;
                if (highlighted && cell?.type === "spangram") {
                  tileClass = "bg-strands-spangram text-amber-950 scale-105 shadow-md";
                } else if (highlighted && cell?.type === "theme") {
                  tileClass = "bg-strands-theme text-white scale-105 shadow-md";
                }
              } else if (isPlayMode) {
                const locked = lockedCells[key];
                const isSelected = activePathSet.has(key);
                const isHinted = hintCellSet.has(key);

                if (locked === "spangram") {
                  tileClass = "bg-strands-spangram text-amber-950 shadow-sm";
                } else if (locked === "theme") {
                  tileClass = "bg-strands-theme text-white shadow-sm";
                } else if (isSelected) {
                  tileClass = "bg-slate-500 text-white scale-105 ring-2 ring-primary shadow-md";
                } else if (isHinted) {
                  tileClass = onDark
                    ? "bg-slate-800 text-amber-200 ring-2 ring-dashed ring-amber-400 animate-pulse"
                    : "bg-strands-grid text-foreground ring-2 ring-dashed ring-amber-400 animate-pulse";
                } else {
                  tileClass = onDark
                    ? "bg-slate-800/90 text-slate-100 border border-slate-700/70 hover:bg-slate-700 cursor-pointer"
                    : "bg-strands-grid text-foreground hover:bg-primary/15 cursor-pointer";
                }
              }

              if (isPlayMode) {
                return (
                  <button
                    key={key}
                    type="button"
                    data-strands-cell="true"
                    data-row={rowIdx}
                    data-col={colIdx}
                    onPointerDown={(e) => handleCellPointerDown(e, rowIdx, colIdx)}
                    aria-label={`Row ${rowIdx + 1} Column ${colIdx + 1}: ${letter}`}
                    className={`flex aspect-square items-center justify-center rounded-full text-sm font-bold uppercase transition-all duration-150 ${tileClass}`}
                  >
                    {letter}
                  </button>
                );
              }

              return (
                <div
                  key={key}
                  className={`flex aspect-square items-center justify-center rounded-full text-sm font-bold uppercase transition-all duration-200 ${tileClass}`}
                >
                  {letter}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Play-mode controls & progress footer */}
      {isPlayMode && (
        <div className="mt-4 space-y-3">
          {/* Tap-mode submit/clear helpers when user is tapping letter by letter */}
          {activePath.length > 0 && (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => submitPath(activePath)}
                disabled={activePath.length < 4}
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-40"
              >
                Submit ({activeWordText})
              </button>
              <button
                type="button"
                onClick={() => updatePath([])}
                className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          )}

          {/* Status row: progress counter + Hint + Reset */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              onDark
                ? "border-slate-700/80 bg-slate-800/70"
                : "border-border/60 bg-muted/40"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${onDark ? "text-slate-100" : "text-foreground"}`}>
                {hydrated ? foundThemeCount : 0} / {totalThemeWords} theme words
              </span>
              {hydrated && spangramFound && (
                <span className="inline-flex items-center gap-1 rounded-full bg-strands-spangram/25 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Spangram
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {!isCompleted && (
                <button
                  type="button"
                  onClick={handleUseHint}
                  disabled={!hintReady}
                  title="Highlight the letters of one remaining theme word"
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300 transition-colors hover:bg-amber-500/20"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  Hint
                  {progress.hintCharge > 0 && progress.hintCharge < 3 && (
                    <span className="opacity-75">({progress.hintCharge}/3)</span>
                  )}
                </button>
              )}

              {hydrated && (progress.foundWords.length > 0 || progress.hintsUsed > 0) && (
                <button
                  type="button"
                  onClick={handleResetBoard}
                  title="Reset board progress"
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Found words chips */}
          {hydrated && progress.foundWords.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5">
              {progress.foundWords.map((word) => {
                const isSp = word === puzzle.spangram;
                return (
                  <span
                    key={word}
                    className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      isSp
                        ? "bg-strands-spangram text-amber-950"
                        : "bg-strands-theme/20 text-strands-theme"
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          )}

          {/* Completion banner with Share Result */}
          {hydrated && isCompleted && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center">
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                Puzzle #{puzzle.id} Complete!
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Found all {totalThemeWords} theme words &amp; the Spangram
                {progress.hintsUsed > 0
                  ? ` using ${progress.hintsUsed} hint${progress.hintsUsed === 1 ? "" : "s"}.`
                  : " with zero hints!"}
              </p>
              <button
                type="button"
                onClick={handleShareResult}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied Result!
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Share Result
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Reveal-mode word highlight buttons */}
      {interactive && !showAnswers && mode === "reveal" && (
        <div className="mt-5 space-y-3">
          <p className={`text-center text-xs ${onDark ? "text-slate-400" : "text-muted-foreground"}`}>
            Tap a word to reveal its path on the grid
          </p>

          {/* Spangram button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => toggleWord(puzzle.spangram)}
              aria-pressed={revealedWords.has(puzzle.spangram)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-all duration-200 ${
                revealedWords.has(puzzle.spangram)
                  ? "bg-strands-spangram text-amber-950 shadow-md shadow-strands-spangram/30"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {revealedWords.has(puzzle.spangram) ? (
                <EyeOff className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Eye className="h-3 w-3" aria-hidden="true" />
              )}
              Spangram ({puzzle.spangram.length} letters)
            </button>
          </div>

          {/* Theme word buttons */}
          <div className="flex flex-wrap justify-center gap-1.5">
            {puzzle.themeWords.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => toggleWord(word)}
                aria-pressed={revealedWords.has(word)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-all duration-200 ${
                  revealedWords.has(word)
                    ? "bg-strands-theme text-white shadow-md shadow-strands-theme/30"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {revealedWords.has(word) ? (
                  <EyeOff className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Eye className="h-3 w-3" aria-hidden="true" />
                )}
                {word}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Static version that always shows answers */
export function StrandsGridStatic({ puzzle }: { puzzle: StrandsPuzzle }) {
  return <StrandsGrid puzzle={puzzle} showAnswers />;
}
