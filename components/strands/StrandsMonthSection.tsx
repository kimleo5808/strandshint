"use client";

import type { StrandsPuzzle } from "@/types/strands";
import {
  loadAllProgress,
  PROGRESS_EVENT,
  type StrandsProgressMap,
} from "@/lib/strands-progress";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { StrandsPuzzleCard } from "./StrandsPuzzleCard";

interface StrandsMonthSectionProps {
  month: string;
  puzzles: StrandsPuzzle[];
  latestId?: number;
}

export function StrandsMonthSection({
  month,
  puzzles,
  latestId,
}: StrandsMonthSectionProps) {
  const [showAll, setShowAll] = useState(false);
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

  const monthLabel = dayjs(`${month}-01`).format("MMMM YYYY");
  const firstId = puzzles[puzzles.length - 1]?.id;
  const lastId = puzzles[0]?.id;

  const displayed = showAll ? puzzles : puzzles.slice(0, 6);
  const hasMore = puzzles.length > 6;

  return (
    <section>
      <h2 className="mb-6 text-center font-heading text-xl font-bold text-foreground sm:text-2xl">
        Strands #{firstId}-{lastId} Archive ({monthLabel})
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((puzzle) => {
          const p = progressMap[puzzle.printDate];
          const status = p?.completed
            ? "solved"
            : (p?.foundWords?.length ?? 0) > 0
              ? "in-progress"
              : "unplayed";

          return (
            <StrandsPuzzleCard
              key={puzzle.printDate}
              puzzle={puzzle}
              isLatest={puzzle.id === latestId}
              status={status}
            />
          );
        })}
      </div>

      {hasMore && !showAll && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 rounded-lg border-2 border-primary px-6 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground"
          >
            Show All {puzzles.length} Puzzles in {monthLabel}
          </button>
        </div>
      )}
    </section>
  );
}
