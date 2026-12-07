'use client'

import type { ConnectionsDifficulty, ConnectionsPuzzle } from '@/types/connections'
import {
  Check,
  Eye,
  Gamepad2,
  RotateCcw,
  Share2,
  Shuffle,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

interface ConnectionsPlayBoardProps {
  puzzle: ConnectionsPuzzle
  heading?: string
}

interface SavedConnectionsState {
  solvedDifficulties: ConnectionsDifficulty[]
  mistakesLeft: number
  history: ConnectionsDifficulty[][]
  guessKeys: string[]
  status: 'playing' | 'won' | 'lost'
}

const BANNER_STYLES: Record<
  ConnectionsDifficulty,
  { bg: string; title: string; words: string; emoji: string; label: string }
> = {
  0: {
    bg: 'bg-yellow-300 border-yellow-400',
    title: 'text-yellow-950',
    words: 'text-yellow-900',
    emoji: '🟨',
    label: 'Yellow',
  },
  1: {
    bg: 'bg-emerald-400 border-emerald-500',
    title: 'text-emerald-950',
    words: 'text-emerald-950/90',
    emoji: '🟩',
    label: 'Green',
  },
  2: {
    bg: 'bg-sky-400 border-sky-500',
    title: 'text-sky-950',
    words: 'text-sky-950/90',
    emoji: '🟦',
    label: 'Blue',
  },
  3: {
    bg: 'bg-purple-400 border-purple-500',
    title: 'text-purple-950',
    words: 'text-purple-950/90',
    emoji: '🟪',
    label: 'Purple',
  },
}

const MAX_MISTAKES = 4

interface BoardCard {
  content: string
  position: number
  difficulty: ConnectionsDifficulty
}

function buildInitialCards(puzzle: ConnectionsPuzzle): BoardCard[] {
  const sortedCats = [...puzzle.categories].sort((a, b) => a.difficulty - b.difficulty)
  const raw: BoardCard[] = []
  sortedCats.forEach((cat, catIdx) => {
    const diff = (
      cat.difficulty >= 0 && cat.difficulty <= 3 ? cat.difficulty : Math.min(3, catIdx)
    ) as ConnectionsDifficulty
    cat.cards.forEach((card) => {
      raw.push({
        content: card.content,
        position: typeof card.position === 'number' ? card.position : 0,
        difficulty: diff,
      })
    })
  })

  const uniquePositions = new Set(raw.map((c) => c.position))
  if (uniquePositions.size === raw.length) {
    return [...raw].sort((a, b) => a.position - b.position)
  }

  // Deterministic interleave fallback if API positions are missing
  const interleaved: BoardCard[] = []
  for (let i = 0; i < 4; i++) {
    for (let c = 0; c < sortedCats.length; c++) {
      const card = sortedCats[c]?.cards[i]
      if (card) {
        const diff = (
          sortedCats[c].difficulty >= 0 && sortedCats[c].difficulty <= 3
            ? sortedCats[c].difficulty
            : Math.min(3, c)
        ) as ConnectionsDifficulty
        interleaved.push({ content: card.content, position: interleaved.length, difficulty: diff })
      }
    }
  }
  return interleaved
}

export function ConnectionsPlayBoard({
  puzzle,
  heading = "Play Today's Connections Board",
}: ConnectionsPlayBoardProps) {
  const storageKey = `connections-play-v1:${puzzle.printDate}`

  const sortedCategories = useMemo(
    () =>
      [...puzzle.categories]
        .map((cat, idx) => ({
          ...cat,
          difficulty: (
            cat.difficulty >= 0 && cat.difficulty <= 3 ? cat.difficulty : Math.min(3, idx)
          ) as ConnectionsDifficulty,
        }))
        .sort((a, b) => a.difficulty - b.difficulty),
    [puzzle]
  )

  const initialCards = useMemo(() => buildInitialCards(puzzle), [puzzle])

  const [mode, setMode] = useState<'play' | 'reveal'>('play')
  const [cards, setCards] = useState<BoardCard[]>(initialCards)
  const [selected, setSelected] = useState<string[]>([])
  const [solvedDifficulties, setSolvedDifficulties] = useState<ConnectionsDifficulty[]>([])
  const [mistakesLeft, setMistakesLeft] = useState<number>(MAX_MISTAKES)
  const [history, setHistory] = useState<ConnectionsDifficulty[][]>([])
  const [guessKeys, setGuessKeys] = useState<string[]>([])
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'warn' | 'success' } | null>(
    null
  )
  const [copied, setCopied] = useState(false)

  // Reset if puzzle date changes
  useEffect(() => {
    setCards(initialCards)
    setSelected([])
    setMode('play')
    setToast(null)
    setCopied(false)

    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const saved = JSON.parse(raw) as SavedConnectionsState
        if (Array.isArray(saved.solvedDifficulties)) {
          setSolvedDifficulties(saved.solvedDifficulties)
          setMistakesLeft(typeof saved.mistakesLeft === 'number' ? saved.mistakesLeft : MAX_MISTAKES)
          setHistory(Array.isArray(saved.history) ? saved.history : [])
          setGuessKeys(Array.isArray(saved.guessKeys) ? saved.guessKeys : [])
          setStatus(saved.status || 'playing')
          return
        }
      }
    } catch {
      // Ignore storage errors
    }

    setSolvedDifficulties([])
    setMistakesLeft(MAX_MISTAKES)
    setHistory([])
    setGuessKeys([])
    setStatus('playing')
  }, [initialCards, storageKey])

  const saveProgress = useCallback(
    (next: SavedConnectionsState) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
    },
    [storageKey]
  )

  const showToast = useCallback((text: string, tone: 'info' | 'warn' | 'success' = 'info') => {
    setToast({ text, tone })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const remainingCards = useMemo(() => {
    const solvedSet = new Set(solvedDifficulties)
    return cards.filter((c) => !solvedSet.has(c.difficulty))
  }, [cards, solvedDifficulties])

  const toggleCard = (word: string) => {
    if (status !== 'playing') return
    setSelected((prev) => {
      if (prev.includes(word)) return prev.filter((w) => w !== word)
      if (prev.length >= 4) return prev
      return [...prev, word]
    })
  }

  const handleShuffle = () => {
    setCards((prev) => {
      const next = [...prev]
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[next[i], next[j]] = [next[j], next[i]]
      }
      return next
    })
  }

  const handleReset = () => {
    setCards(initialCards)
    setSelected([])
    setSolvedDifficulties([])
    setMistakesLeft(MAX_MISTAKES)
    setHistory([])
    setGuessKeys([])
    setStatus('playing')
    setToast(null)
    setCopied(false)
    try {
      window.localStorage.removeItem(storageKey)
    } catch {
      // Ignore
    }
  }

  const handleSubmit = () => {
    if (status !== 'playing' || selected.length !== 4) return

    const guessKey = [...selected].sort().join('|')
    if (guessKeys.includes(guessKey)) {
      showToast('Already guessed that combination!', 'info')
      return
    }

    const pickedCards = selected
      .map((w) => cards.find((c) => c.content === w))
      .filter((c): c is BoardCard => Boolean(c))
    const pickedDiffs = pickedCards.map((c) => c.difficulty)

    // Count matches per category
    const counts = new Map<ConnectionsDifficulty, number>()
    for (const d of pickedDiffs) {
      counts.set(d, (counts.get(d) ?? 0) + 1)
    }

    const nextGuessKeys = [...guessKeys, guessKey]
    const nextHistory = [...history, pickedDiffs]

    // Check for 4-of-a-kind match
    let matchedDiff: ConnectionsDifficulty | null = null
    let maxMatch = 0
    for (const [d, count] of counts.entries()) {
      if (count > maxMatch) maxMatch = count
      if (count === 4) matchedDiff = d
    }

    if (matchedDiff !== null) {
      const nextSolved = [...solvedDifficulties, matchedDiff]
      const won = nextSolved.length === sortedCategories.length
      const nextStatus: 'playing' | 'won' | 'lost' = won ? 'won' : 'playing'

      setSolvedDifficulties(nextSolved)
      setSelected([])
      setGuessKeys(nextGuessKeys)
      setHistory(nextHistory)
      setStatus(nextStatus)
      saveProgress({
        solvedDifficulties: nextSolved,
        mistakesLeft,
        history: nextHistory,
        guessKeys: nextGuessKeys,
        status: nextStatus,
      })
      showToast(
        won ? 'Puzzle solved! All 4 groups found.' : `${BANNER_STYLES[matchedDiff].label} group found!`,
        'success'
      )
      return
    }

    const nextMistakes = Math.max(0, mistakesLeft - 1)
    const lost = nextMistakes === 0
    const nextStatus: 'playing' | 'won' | 'lost' = lost ? 'lost' : 'playing'
    const nextSolved = lost
      ? ([
          ...solvedDifficulties,
          ...sortedCategories
            .map((c) => c.difficulty)
            .filter((d) => !solvedDifficulties.includes(d)),
        ] as ConnectionsDifficulty[])
      : solvedDifficulties

    setMistakesLeft(nextMistakes)
    setGuessKeys(nextGuessKeys)
    setHistory(nextHistory)
    setStatus(nextStatus)
    if (lost) {
      setSolvedDifficulties(nextSolved)
      setSelected([])
      showToast('Out of mistakes — full solution revealed.', 'warn')
    } else if (maxMatch === 3) {
      showToast('One away...', 'warn')
    } else {
      showToast('Not quite — try a different group.', 'info')
    }

    saveProgress({
      solvedDifficulties: nextSolved,
      mistakesLeft: nextMistakes,
      history: nextHistory,
      guessKeys: nextGuessKeys,
      status: nextStatus,
    })
  }

  const handleShare = async () => {
    const grid = history
      .map((row) => row.map((d) => BANNER_STYLES[d].emoji).join(''))
      .join('\n')
    const text = `Connections #${puzzle.id}\n${grid}\nPlay free: https://strandshint.app/connections-hint-today`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      showToast('Copy failed — please copy manually.', 'info')
    }
  }

  const displayedSolved =
    mode === 'reveal'
      ? sortedCategories
      : solvedDifficulties
          .map((d) => sortedCategories.find((c) => c.difficulty === d))
          .filter((c): c is (typeof sortedCategories)[number] => Boolean(c))

  return (
    <div className="rounded-2xl border border-purple-200/80 bg-card p-5 sm:p-6 shadow-sm dark:border-purple-900/40">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">{heading}</h2>
          <p className="text-xs text-muted-foreground">
            Create four groups of four connected words.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setMode('play')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'play'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            Play Board
          </button>
          <button
            type="button"
            onClick={() => setMode('reveal')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'reveal'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Reveal Answers
          </button>
        </div>
      </div>

      {/* Toast feedback */}
      <div className="min-h-[28px] mb-2 flex items-center justify-center">
        {toast && (
          <span
            role="status"
            className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold shadow-sm ${
              toast.tone === 'success'
                ? 'bg-emerald-600 text-white'
                : toast.tone === 'warn'
                  ? 'bg-amber-500 text-amber-950'
                  : 'bg-slate-800 text-white'
            }`}
          >
            {toast.text}
          </span>
        )}
      </div>

      {/* Solved categories stacked at top */}
      {displayedSolved.length > 0 && (
        <div className="space-y-2 mb-2">
          {displayedSolved.map((cat) => {
            const style = BANNER_STYLES[cat.difficulty]
            return (
              <div
                key={cat.difficulty}
                className={`rounded-xl border px-4 py-3 text-center ${style.bg}`}
              >
                <p className={`text-xs font-extrabold uppercase tracking-wider ${style.title}`}>
                  {cat.title}
                </p>
                <p className={`mt-0.5 text-xs sm:text-sm font-medium uppercase ${style.words}`}>
                  {cat.cards.map((c) => c.content).join(', ')}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {/* Unsolved 4x4 word grid */}
      {mode === 'play' && remainingCards.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {remainingCards.map((card) => {
            const isSelected = selected.includes(card.content)
            return (
              <button
                key={card.content}
                type="button"
                onClick={() => toggleCard(card.content)}
                aria-pressed={isSelected}
                className={`flex min-h-[60px] sm:min-h-[68px] items-center justify-center rounded-xl border px-1.5 py-2 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide transition-all select-none ${
                  isSelected
                    ? 'border-slate-800 bg-slate-800 text-white shadow-sm scale-[0.98] dark:border-slate-200 dark:bg-slate-100 dark:text-slate-900'
                    : 'border-border bg-muted/50 text-foreground hover:bg-muted hover:border-purple-300'
                }`}
              >
                <span className="leading-tight break-words">{card.content}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* Controls & mistakes bar */}
      {mode === 'play' && (
        <div className="mt-4 space-y-3">
          {/* Mistakes remaining */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>Mistakes remaining:</span>
            <div className="flex items-center gap-1.5" aria-label={`${mistakesLeft} mistakes left`}>
              {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                <span
                  key={i}
                  className={`h-3 w-3 rounded-full transition-all ${
                    i < mistakesLeft
                      ? 'bg-slate-700 dark:bg-slate-300'
                      : 'bg-muted border border-border opacity-40'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Action buttons */}
          {status === 'playing' ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Shuffle className="h-3.5 w-3.5" />
                Shuffle
              </button>
              <button
                type="button"
                onClick={() => setSelected([])}
                disabled={selected.length === 0}
                className="rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Deselect All
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={selected.length !== 4}
                className="rounded-full bg-purple-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-700 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:cursor-not-allowed"
              >
                Submit
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-700"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Share Result'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play Again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
