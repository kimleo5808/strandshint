'use client'

import type { ConnectionsPuzzle } from '@/types/connections'
import { ConnectionsPuzzleCard } from './ConnectionsPuzzleCard'
import dayjs from 'dayjs'
import { useState } from 'react'

interface ConnectionsMonthSectionProps {
  yearMonth: string
  puzzles: ConnectionsPuzzle[]
  latestId?: number
}

export function ConnectionsMonthSection({
  yearMonth,
  puzzles,
  latestId,
}: ConnectionsMonthSectionProps) {
  const [showAll, setShowAll] = useState(false)
  const label = dayjs(yearMonth + '-01').format('MMMM YYYY')
  const displayed = showAll ? puzzles : puzzles.slice(0, 6)
  const hasMore = puzzles.length > 6

  return (
    <section id={yearMonth} className="scroll-mt-20">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="font-heading text-lg font-bold text-foreground">
          {label} Connections Archive
        </h2>
        <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-700">
          {puzzles.length} puzzle{puzzles.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((puzzle) => (
          <ConnectionsPuzzleCard
            key={puzzle.printDate}
            puzzle={puzzle}
            isLatest={puzzle.id === latestId}
          />
        ))}
      </div>
      {hasMore && !showAll && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-purple-500/40 px-5 py-2 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-950/30"
          >
            Show All {puzzles.length} Puzzles in {label}
          </button>
        </div>
      )}
    </section>
  )
}
