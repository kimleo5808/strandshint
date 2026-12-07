import type { StrandsPuzzle } from "@/types/strands";
import dayjs from "dayjs";
import { ArrowRight, CheckCircle2, Gamepad2 } from "lucide-react";
import Link from "next/link";

interface StrandsPuzzleCardProps {
  puzzle: StrandsPuzzle;
  isLatest?: boolean;
  status?: "solved" | "in-progress" | "unplayed";
}

export function StrandsPuzzleCard({
  puzzle,
  isLatest,
  status = "unplayed",
}: StrandsPuzzleCardProps) {
  const formattedDate = dayjs(puzzle.printDate).format("MMMM D, YYYY");

  return (
    <Link
      href={`/strands-hint/${puzzle.printDate}`}
      className={`group block rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md ${
        status === "solved"
          ? "border-emerald-500/40 bg-emerald-500/[0.03]"
          : "border-border"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-block rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
          Puzzle #{puzzle.id}
        </span>
        {isLatest && (
          <span className="inline-block rounded-md bg-emerald-500 px-2 py-0.5 text-xs font-bold text-white">
            Latest
          </span>
        )}
        {status === "solved" && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            Solved
          </span>
        )}
        {status === "in-progress" && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
            In Progress
          </span>
        )}
      </div>

      <h3 className="mt-3 text-sm font-bold text-foreground line-clamp-1">
        &ldquo;{puzzle.clue}&rdquo;
      </h3>

      <div className="mt-2 space-y-1">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-strands-spangram" />
          <span className="truncate">Spangram: {puzzle.spangram.length} letters</span>
        </p>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-strands-theme" />
          <span>{puzzle.themeWords.length} theme words</span>
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{formattedDate}</span>
        <span className="flex items-center gap-1 text-xs font-medium text-primary">
          <Gamepad2 className="h-3 w-3" aria-hidden="true" />
          {status === "solved" ? "Replay / Review" : "Play & Hints"}
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function StrandsPuzzleCardCompact({ puzzle }: { puzzle: StrandsPuzzle }) {
  return (
    <Link
      href={`/strands-hint/${puzzle.printDate}`}
      className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-primary/5"
    >
      <div className="flex gap-1">
        <span className="h-2 w-2 rounded-full bg-strands-spangram" />
        <span className="h-2 w-2 rounded-full bg-strands-theme" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          #{puzzle.id} — {dayjs(puzzle.printDate).format("MMM D")}
        </p>
      </div>
      <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
    </Link>
  );
}
