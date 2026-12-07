'use client'

import type { WordlePuzzle } from '@/types/wordle-hint'
import { WordlePuzzleCard } from './WordlePuzzleCard'
import dayjs from 'dayjs'
import { useState } from 'react'

interface WordleMonthSectionProps {
  yearMonth: string
  puzzles: WordlePuzzle[]
  latestId?: number
  showAnswers?: boolean
}

export function WordleMonthSection({
  yearMonth,
  puzzles,
  latestId,
  showAnswers = false,
}: WordleMonthSectionProps) {
  const [showAll, setShowAll] = useState(false)
  const label = dayjs(yearMonth + '-01').format('MMMM YYYY')
  const displayed = showAll ? puzzles : puzzles.slice(0, 6)
  const hasMore = puzzles.length > 6

  return (
    <section id={yearMonth} className="scroll-mt-20">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          {label} Wordle Archive
        </h2>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          {puzzles.length} puzzle{puzzles.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((puzzle) => (
          <WordlePuzzleCard
            key={puzzle.printDate}
            puzzle={puzzle}
            isLatest={puzzle.id === latestId}
            showAnswer={showAnswers}
          />
        ))}
      </div>
      {hasMore && !showAll && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 px-5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/30"
          >
            Show All {puzzles.length} Puzzles in {label}
          </button>
        </div>
      )}
    </section>
  )
}
