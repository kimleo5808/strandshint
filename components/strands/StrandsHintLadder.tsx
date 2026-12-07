"use client";

import type { StrandsPuzzle } from "@/types/strands";
import {
  getFirstLetters,
  getFirstTwoLetters,
  getSpangramDirection,
} from "@/lib/strands-hints";
import { track } from "@/lib/track";
import { ChevronDown, Eye, EyeOff, Lightbulb, ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { StrandsGridStatic } from "./StrandsGrid";

/**
 * Progressive hint ladder.
 *
 * Uses native <details>/<summary> semantics so every hint stays cleanly
 * crawlable and accessible without blurring over labels or creating a
 * paywall-like wall of grey boxes.
 *
 * - Rung 1 (Spangram length + direction) is open by default as a gentle,
 *   spoiler-free nudge that gives immediate value on first paint.
 * - Rungs 2–6 stay compact until clicked, and can be toggled open/closed
 *   individually or all at once.
 */

interface StrandsHintLadderProps {
  puzzle: StrandsPuzzle;
  /** "compact" for the homepage preview, "full" for the dedicated hint page */
  variant?: "compact" | "full";
  /** Use fixed dark colors (for the dark homepage section) */
  onDark?: boolean;
}

interface Rung {
  label: string;
  hintMeta?: string;
  content: ReactNode;
  tone: "normal" | "spangram" | "answer";
}

export function StrandsHintLadder({
  puzzle,
  variant = "compact",
  onDark = false,
}: StrandsHintLadderProps) {
  const direction = getSpangramDirection(puzzle);

  const p = {
    title: onDark ? "text-white" : "text-foreground",
    muted: onDark ? "text-slate-400" : "text-muted-foreground",
    content: onDark ? "text-slate-200" : "text-muted-foreground",
    divider: onDark ? "border-slate-700/80" : "border-border/80",
    chip: onDark
      ? "bg-strands-theme/25 text-white"
      : "bg-strands-theme/15 text-foreground",
    spangramWord: onDark ? "text-amber-300" : "text-foreground",
    rowNormal: onDark
      ? "border-slate-700/90 bg-slate-800/70 hover:border-slate-600"
      : "border-border bg-muted/25 hover:border-primary/30",
    rowSpangram: onDark
      ? "border-amber-500/35 bg-amber-500/[0.08] hover:border-amber-400/50"
      : "border-strands-spangram/40 bg-strands-spangram/10 hover:border-strands-spangram/60",
    rowAnswer: onDark
      ? "border-rose-500/35 bg-rose-500/[0.08] hover:border-rose-400/50"
      : "border-destructive/30 bg-destructive/5 hover:border-destructive/50",
    answerBadge: onDark
      ? "bg-rose-500/20 text-rose-300"
      : "bg-destructive/15 text-destructive",
    pillIdle: onDark
      ? "bg-slate-700/80 text-sky-300 group-hover/summary:bg-slate-700"
      : "bg-primary/10 text-primary group-hover/summary:bg-primary/15",
    pillOpen: onDark
      ? "bg-slate-700/60 text-slate-300"
      : "bg-muted text-muted-foreground",
  };

  const rungs: Rung[] = [
    {
      label: "Spangram hint",
      hintMeta: "Gentle nudge",
      tone: "spangram",
      content: (
        <>
          The Spangram is <strong>{puzzle.spangram.length} letters</strong> and{" "}
          {direction.description}.
        </>
      ),
    },
    {
      label: "First letters",
      hintMeta: `${puzzle.themeWords.length} theme words`,
      tone: "normal",
      content: (
        <>
          Each theme word starts with:{" "}
          <strong className={onDark ? "text-white" : "text-foreground"}>
            {getFirstLetters(puzzle.themeWords)}
          </strong>
          .
        </>
      ),
    },
    {
      label: "First two letters",
      hintMeta: "Stronger nudge",
      tone: "normal",
      content: (
        <>
          The first two letters of each theme word:{" "}
          <strong className={onDark ? "text-white" : "text-foreground"}>
            {getFirstTwoLetters(puzzle.themeWords)}
          </strong>
          .
        </>
      ),
    },
    {
      label: `All ${puzzle.themeWords.length} theme words`,
      tone: "normal",
      content: (
        <div className="flex flex-wrap gap-1.5">
          {puzzle.themeWords.map((w) => (
            <span
              key={w}
              className={`rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${p.chip}`}
            >
              {w}
            </span>
          ))}
        </div>
      ),
    },
    {
      label: "The Spangram word",
      tone: "spangram",
      content: (
        <span
          className={`font-mono text-base font-bold uppercase tracking-wider ${p.spangramWord}`}
        >
          {puzzle.spangram}
        </span>
      ),
    },
    {
      label: "Full solution",
      tone: "answer",
      content: (
        <div>
          <p className={`mb-3 text-xs ${p.muted}`}>
            Every theme word and the Spangram, highlighted on the grid.
          </p>
          <div className="rounded-xl border border-border bg-card p-4 text-foreground">
            <StrandsGridStatic puzzle={puzzle} />
          </div>
        </div>
      ),
    },
  ];

  // Rung 0 (gentle Spangram direction/length hint) starts open so players
  // immediately see useful, spoiler-free guidance without a wall of blurs.
  const [revealed, setRevealed] = useState<boolean[]>(() =>
    rungs.map((_, idx) => idx === 0)
  );
  const revealedCount = revealed.filter(Boolean).length;

  const toggleRung = (i: number) => {
    setRevealed((prev) => {
      const nextOpen = !prev[i];
      if (nextOpen) {
        track("strands_hint_reveal", {
          rung_index: i + 1,
          rung_label: rungs[i].label,
          variant,
        });
      }
      return prev.map((v, idx) => (idx === i ? nextOpen : v));
    });
  };

  const revealAll = () => {
    setRevealed(rungs.map(() => true));
    track("strands_hint_reveal_all", { variant });
  };

  const hideSpoilers = () => {
    setRevealed(rungs.map((_, idx) => idx === 0));
  };

  return (
    <div className="w-full text-left">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-500" aria-hidden="true" />
          <span className={`font-heading text-sm font-bold ${p.title}`}>
            Progressive Hints
          </span>
          <span
            className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary"
            aria-label={`${revealedCount} of ${rungs.length} hints revealed`}
          >
            {revealedCount}/{rungs.length}
          </span>
        </div>
        {revealedCount < rungs.length ? (
          <button
            type="button"
            onClick={revealAll}
            className={`text-xs font-medium transition-colors hover:text-primary ${p.muted}`}
          >
            Reveal all
          </button>
        ) : (
          <button
            type="button"
            onClick={hideSpoilers}
            className={`text-xs font-medium transition-colors hover:text-primary ${p.muted}`}
          >
            Hide spoilers
          </button>
        )}
      </div>

      <p className={`mb-4 text-xs ${p.muted}`}>
        Step 1 is spoiler-free. Open more levels only when you need a bigger nudge.
      </p>

      <ol className={variant === "compact" ? "space-y-2.5" : "space-y-3"}>
        {rungs.map((rung, i) => (
          <RungRow
            key={rung.label}
            index={i}
            rung={rung}
            revealed={revealed[i]}
            onToggle={() => toggleRung(i)}
            p={p}
          />
        ))}
      </ol>

      {variant === "full" && (
        <HintFeedback puzzleDate={puzzle.printDate} muted={p.muted} />
      )}
    </div>
  );
}

function HintFeedback({
  puzzleDate,
  muted,
}: {
  puzzleDate: string;
  muted: string;
}) {
  const storageKey = `strands_hint_feedback_${puzzleDate}`;
  const [voted, setVoted] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    try {
      const v = window.localStorage.getItem(storageKey);
      if (v === "up" || v === "down") setVoted(v);
    } catch {
      // localStorage unavailable — ignore
    }
  }, [storageKey]);

  const vote = (value: "up" | "down") => {
    setVoted(value);
    try {
      window.localStorage.setItem(storageKey, value);
    } catch {
      // ignore
    }
    track("strands_hint_feedback", { value, puzzle_date: puzzleDate });
  };

  if (voted) {
    return (
      <p className={`mt-5 text-center text-xs ${muted}`}>
        Thanks for the feedback! 🙌
      </p>
    );
  }

  return (
    <div className="mt-5 flex items-center justify-center gap-3">
      <span className={`text-xs ${muted}`}>Were these hints helpful?</span>
      <button
        type="button"
        onClick={() => vote("up")}
        aria-label="These hints were helpful"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-500/50 hover:text-emerald-500"
      >
        <ThumbsUp className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => vote("down")}
        aria-label="These hints were not helpful"
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-rose-500/50 hover:text-rose-500"
      >
        <ThumbsDown className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

function RungRow({
  index,
  rung,
  revealed,
  onToggle,
  p,
}: {
  index: number;
  rung: Rung;
  revealed: boolean;
  onToggle: () => void;
  p: Record<string, string>;
}) {
  const accent =
    rung.tone === "answer"
      ? p.rowAnswer
      : rung.tone === "spangram"
        ? p.rowSpangram
        : p.rowNormal;

  return (
    <li className={`overflow-hidden rounded-xl border transition-colors ${accent}`}>
      <details
        open={revealed}
        onToggle={(e) => {
          const isOpen = (e.currentTarget as HTMLDetailsElement).open;
          if (isOpen !== revealed) onToggle();
        }}
      >
        <summary
          onClick={(e) => {
            e.preventDefault();
            onToggle();
          }}
          className="group/summary flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 select-none [&::-webkit-details-marker]:hidden"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <span className={`truncate text-xs font-bold sm:text-sm ${p.title}`}>
              {rung.label}
            </span>
            {rung.tone === "answer" ? (
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${p.answerBadge}`}
              >
                Spoiler
              </span>
            ) : rung.hintMeta ? (
              <span className={`hidden text-[11px] sm:inline ${p.muted}`}>
                · {rung.hintMeta}
              </span>
            ) : null}
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              revealed ? p.pillOpen : p.pillIdle
            }`}
          >
            {revealed ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Reveal
              </>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                revealed ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </span>
        </summary>

        <div className={`border-t px-4 py-3 text-sm leading-relaxed ${p.divider} ${p.content}`}>
          {rung.content}
        </div>
      </details>
    </li>
  );
}
