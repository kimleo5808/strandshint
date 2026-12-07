"use client";

import {
  loadAllProgress,
  PROGRESS_EVENT,
  type StrandsProgressMap,
} from "@/lib/strands-progress";
import { CheckCircle2, Shuffle, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface ArchiveProgressBarProps {
  allDates: string[];
}

export function ArchiveProgressBar({ allDates }: ArchiveProgressBarProps) {
  const router = useRouter();
  const [progressMap, setProgressMap] = useState<StrandsProgressMap>({});

  useEffect(() => {
    const sync = () => setProgressMap(loadAllProgress());
    sync();
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const total = allDates.length;
  const solvedCount = allDates.filter((d) => progressMap[d]?.completed).length;
  const inProgressCount = allDates.filter(
    (d) => !progressMap[d]?.completed && (progressMap[d]?.foundWords?.length ?? 0) > 0
  ).length;
  const pct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  const handlePlayRandom = () => {
    const unsolved = allDates.filter((d) => !progressMap[d]?.completed);
    const pool = unsolved.length > 0 ? unsolved : allDates;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/strands-hint/${pick}`);
  };

  return (
    <div className="mx-auto mt-6 max-w-3xl rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground flex items-center gap-2">
              Your Free Archive Progress
              {solvedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {solvedCount} solved
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {solvedCount} of {total} puzzles completed ({pct}%)
              {inProgressCount > 0 ? ` · ${inProgressCount} in progress` : ""} · saved locally in your browser
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePlayRandom}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 shrink-0"
        >
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          Play Random Puzzle
        </button>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
