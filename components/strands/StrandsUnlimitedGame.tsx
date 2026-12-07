'use client'

import { StrandsGrid } from '@/components/strands/StrandsGrid'
import {
  loadAllProgress,
  PROGRESS_EVENT,
  type StrandsProgressMap,
} from '@/lib/strands-progress'
import type { StrandsPuzzle } from '@/types/strands'
import dayjs from 'dayjs'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  Filter,
  Flame,
  Lightbulb,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

export interface StrandsUnlimitedGameProps {
  puzzles: StrandsPuzzle[]
}

type PoolFilter = 'all' | 'unsolved' | 'long-spangram'

function describeSpangramDirection(puzzle: StrandsPuzzle): string {
  const coords = puzzle.spangramCoords
  if (!coords || coords.length < 2) {
    return 'Stretches across two opposite edges of the 6×8 grid.'
  }
  const first = coords[0]
  const last = coords[coords.length - 1]
  const touchesLeftRight =
    (first[1] === 0 && last[1] === 5) || (first[1] === 5 && last[1] === 0)
  const touchesTopBottom =
    (first[0] === 0 && last[0] === 7) || (first[0] === 7 && last[0] === 0)

  if (touchesLeftRight) {
    return `Runs horizontally from ${first[1] === 0 ? 'the left edge to the right edge' : 'the right edge to the left edge'} across the grid.`
  }
  if (touchesTopBottom) {
    return `Runs vertically from ${first[0] === 0 ? 'the top edge to the bottom edge' : 'the bottom edge to the top edge'} of the board.`
  }
  const rowSpan = Math.abs(last[0] - first[0])
  const colSpan = Math.abs(last[1] - first[1])
  return rowSpan >= colSpan
    ? 'Runs mostly vertically across the 6×8 grid.'
    : 'Runs mostly horizontally across the 6×8 grid.'
}

export function StrandsUnlimitedGame({ puzzles }: StrandsUnlimitedGameProps) {
  const [poolFilter, setPoolFilter] = useState<PoolFilter>('all')
  const [activeDate, setActiveDate] = useState<string>(puzzles[0]?.printDate ?? '')
  const [progressMap, setProgressMap] = useState<StrandsProgressMap>({})
  const [hintLevel, setHintLevel] = useState(0)

  // Hydrate & stay synced with site-wide strands-progress storage
  useEffect(() => {
    const sync = () => setProgressMap(loadAllProgress())
    sync()
    window.addEventListener(PROGRESS_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  // Reset hint drawer when switching grids
  useEffect(() => {
    setHintLevel(0)
  }, [activeDate])

  const solvedDates = useMemo(() => {
    const set = new Set<string>()
    for (const [date, prog] of Object.entries(progressMap)) {
      if (prog?.completed) set.add(date)
    }
    return set
  }, [progressMap])

  const filteredPuzzles = useMemo(() => {
    if (poolFilter === 'unsolved') {
      const list = puzzles.filter((p) => !solvedDates.has(p.printDate))
      return list.length > 0 ? list : puzzles
    }
    if (poolFilter === 'long-spangram') {
      const list = puzzles.filter((p) => p.spangram.length >= 12)
      return list.length > 0 ? list : puzzles
    }
    return puzzles
  }, [poolFilter, puzzles, solvedDates])

  const currentIdx = useMemo(() => {
    const idx = filteredPuzzles.findIndex((p) => p.printDate === activeDate)
    return idx >= 0 ? idx : 0
  }, [activeDate, filteredPuzzles])

  const puzzle = filteredPuzzles[currentIdx] ?? puzzles[0]

  if (!puzzle) return null

  const isSolved = solvedDates.has(puzzle.printDate)
  const solvedCount = solvedDates.size
  const inProgressCount = Object.values(progressMap).filter(
    (p) => !p.completed && p.foundWords.length > 0
  ).length

  const goOlder = () => {
    const nextIdx = Math.min(filteredPuzzles.length - 1, currentIdx + 1)
    setActiveDate(filteredPuzzles[nextIdx].printDate)
  }

  const goNewer = () => {
    const nextIdx = Math.max(0, currentIdx - 1)
    setActiveDate(filteredPuzzles[nextIdx].printDate)
  }

  const pickRandomUnsolved = () => {
    const candidates = filteredPuzzles.filter(
      (p) => !solvedDates.has(p.printDate) && p.printDate !== puzzle.printDate
    )
    const pool =
      candidates.length > 0
        ? candidates
        : filteredPuzzles.filter((p) => p.printDate !== puzzle.printDate)

    if (pool.length > 0) {
      const pick = pool[Math.floor(Math.random() * pool.length)]
      setActiveDate(pick.printDate)
    }
  }

  const spangramUpper = puzzle.spangram.toUpperCase()
  const themeStarters = [...puzzle.themeWords]
    .sort()
    .map((w) => `${w[0]?.toUpperCase() ?? '?'} (${w.length})`)
    .join(', ')

  const progressiveHints = [
    {
      label: 'Hint 1: Spangram Direction',
      text: describeSpangramDirection(puzzle),
    },
    {
      label: 'Hint 2: Spangram Length & Edges',
      text: `The golden Spangram is ${spangramUpper.length} letters long, starts with "${spangramUpper[0]}", and ends with "${spangramUpper[spangramUpper.length - 1]}".`,
    },
    {
      label: 'Hint 3: Theme Word Starters',
      text: `${puzzle.themeWords.length} blue theme words — starting letters & lengths: ${themeStarters}.`,
    },
    {
      label: 'Hint 4: Spangram Answer',
      text: `Today's Spangram for puzzle #${puzzle.id} is "${spangramUpper}".`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* ── Primary 6×8 Playable Strands Grid ── */}
      <div className="lg:col-span-7 rounded-2xl border border-sky-200/80 bg-card p-5 sm:p-6 shadow-sm dark:border-sky-900/40">
        {/* Top puzzle switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goOlder}
              disabled={currentIdx >= filteredPuzzles.length - 1}
              aria-label="Older Strands grid"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold text-foreground">
                  Puzzle #{puzzle.id}
                </span>
                {isSolved && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Solved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {dayjs(puzzle.printDate).format('MMM D, YYYY')} · {puzzle.themeWords.length} theme
                words + 1 Spangram
              </p>
            </div>
            <button
              type="button"
              onClick={goNewer}
              disabled={currentIdx <= 0}
              aria-label="Newer Strands grid"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={pickRandomUnsolved}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-sky-700"
          >
            <Dices className="h-3.5 w-3.5" />
            Random Unsolved
          </button>
        </div>

        {/* Theme clue strip */}
        <div className="mb-4 rounded-xl border border-sky-200/70 bg-sky-50/70 px-4 py-2.5 text-center dark:border-sky-900/40 dark:bg-sky-950/30">
          <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            Theme Clue
          </p>
          <p className="font-heading text-base font-bold text-foreground">
            &ldquo;{puzzle.clue}&rdquo;
          </p>
        </div>

        {/* Full Interactive 6×8 Board */}
        <StrandsGrid key={puzzle.printDate} puzzle={puzzle} interactive />

        {/* Quick next-board prompt when solved */}
        {isSolved && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Grid #{puzzle.id} cleared! Ready for your next board?
            </span>
            <button
              type="button"
              onClick={pickRandomUnsolved}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <Dices className="h-3.5 w-3.5" />
              Next Random Grid
            </button>
          </div>
        )}
      </div>

      {/* ── Right Companion Panel: Pool Filter, Synced Stats, Spoiler-Free Hints ── */}
      <div className="lg:col-span-5 space-y-4">
        {/* Pool Filter */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            <Filter className="h-3.5 w-3.5 text-sky-600" />
            Grid Pool Filter
          </p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'all' as PoolFilter, label: 'All Grids', sub: `${puzzles.length} boards` },
              {
                id: 'unsolved' as PoolFilter,
                label: 'Unsolved',
                sub: `${Math.max(0, puzzles.length - solvedCount)} left`,
              },
              {
                id: 'long-spangram' as PoolFilter,
                label: 'Hard (12+)',
                sub: 'Long Spangram',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPoolFilter(opt.id)}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                  poolFilter === opt.id
                    ? 'border-sky-500 bg-sky-50/80 dark:bg-sky-950/30'
                    : 'border-border bg-background hover:bg-muted/40'
                }`}
              >
                <span className="text-xs font-bold text-foreground">{opt.label}</span>
                <span className="mt-0.5 text-[10px] text-muted-foreground">{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Synced Progress Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Grids Solved
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-foreground">
              {solvedCount}
              <span className="text-xs font-normal text-muted-foreground">
                {' '}
                / {puzzles.length}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flame className="h-3.5 w-3.5 text-sky-500" />
              In Progress
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-foreground">
              {inProgressCount}
              <span className="text-xs font-normal text-muted-foreground"> saved</span>
            </p>
          </div>
        </div>

        {/* On-Demand Spoiler-Free Hint Drawer */}
        <div className="rounded-2xl border border-sky-200/70 bg-card p-4 shadow-sm dark:border-sky-900/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span className="font-heading text-sm font-bold text-foreground">
                Spoiler-Free Hints
              </span>
            </div>
            <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
              {hintLevel}/{progressiveHints.length}
            </span>
          </div>

          <div className="space-y-2">
            {progressiveHints.map((hint, idx) =>
              idx < hintLevel ? (
                <div
                  key={hint.label}
                  className="rounded-xl bg-sky-50/80 px-3 py-2 text-xs leading-relaxed text-muted-foreground dark:bg-sky-950/30"
                >
                  <p className="font-semibold text-foreground">{hint.label}</p>
                  <p className="mt-0.5">{hint.text}</p>
                </div>
              ) : idx === hintLevel ? (
                <button
                  key={hint.label}
                  type="button"
                  onClick={() => setHintLevel(idx + 1)}
                  className="flex w-full items-center gap-2 rounded-xl border border-dashed border-sky-300 px-3 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-sky-500 hover:text-sky-700 dark:border-sky-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Unlock {hint.label}
                </button>
              ) : null
            )}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            Tip: Find 3 non-theme words on the grid to charge the in-game hint button, or switch to
            Reveal Words anytime.
          </p>
        </div>
      </div>
    </div>
  )
}
