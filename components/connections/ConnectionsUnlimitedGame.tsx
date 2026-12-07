'use client'

import type { ConnectionsDifficulty, ConnectionsPuzzle } from '@/types/connections'
import dayjs from 'dayjs'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  Flame,
  Infinity as InfinityIcon,
  Lightbulb,
  RotateCcw,
  Share2,
  Shield,
  Shuffle,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

export interface ConnectionsUnlimitedGameProps {
  puzzles: ConnectionsPuzzle[]
}

type PlayMode = 'classic' | 'relaxed'

interface BoardCard {
  content: string
  position: number
  difficulty: ConnectionsDifficulty
}

interface UnlimitedStats {
  solvedDates: string[]
  streak: number
  bestStreak: number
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
const STATS_KEY = 'connections-unlimited-stats-v1'

function normalizeCategories(puzzle: ConnectionsPuzzle) {
  return [...puzzle.categories]
    .map((cat, idx) => ({
      ...cat,
      difficulty: (
        cat.difficulty >= 0 && cat.difficulty <= 3 ? cat.difficulty : Math.min(3, idx)
      ) as ConnectionsDifficulty,
    }))
    .sort((a, b) => a.difficulty - b.difficulty)
}

function buildInitialCards(puzzle: ConnectionsPuzzle): BoardCard[] {
  const sortedCats = normalizeCategories(puzzle)
  const raw: BoardCard[] = []
  sortedCats.forEach((cat) => {
    cat.cards.forEach((card) => {
      raw.push({
        content: card.content,
        position: typeof card.position === 'number' ? card.position : 0,
        difficulty: cat.difficulty,
      })
    })
  })

  const uniquePositions = new Set(raw.map((c) => c.position))
  if (uniquePositions.size === raw.length) {
    return [...raw].sort((a, b) => a.position - b.position)
  }

  const interleaved: BoardCard[] = []
  for (let i = 0; i < 4; i++) {
    for (let c = 0; c < sortedCats.length; c++) {
      const card = sortedCats[c]?.cards[i]
      if (card) {
        interleaved.push({
          content: card.content,
          position: interleaved.length,
          difficulty: sortedCats[c].difficulty,
        })
      }
    }
  }
  return interleaved
}

export function ConnectionsUnlimitedGame({ puzzles }: ConnectionsUnlimitedGameProps) {
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const [playMode, setPlayMode] = useState<PlayMode>('classic')
  const [stats, setStats] = useState<UnlimitedStats>({
    solvedDates: [],
    streak: 0,
    bestStreak: 0,
  })

  const puzzle = puzzles[puzzleIndex] ?? puzzles[0]
  const sortedCategories = useMemo(
    () => (puzzle ? normalizeCategories(puzzle) : []),
    [puzzle]
  )
  const initialCards = useMemo(
    () => (puzzle ? buildInitialCards(puzzle) : []),
    [puzzle]
  )

  const [cards, setCards] = useState<BoardCard[]>(initialCards)
  const [selected, setSelected] = useState<string[]>([])
  const [solvedDifficulties, setSolvedDifficulties] = useState<ConnectionsDifficulty[]>([])
  const [mistakesUsed, setMistakesUsed] = useState(0)
  const [history, setHistory] = useState<ConnectionsDifficulty[][]>([])
  const [guessKeys, setGuessKeys] = useState<string[]>([])
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [hintLevel, setHintLevel] = useState(0)
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'warn' | 'success' } | null>(
    null
  )
  const [copied, setCopied] = useState(false)

  // Hydrate aggregate unlimited stats
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STATS_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as UnlimitedStats
        if (Array.isArray(parsed.solvedDates)) {
          setStats({
            solvedDates: parsed.solvedDates,
            streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
            bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
          })
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  // Reset board cleanly whenever active puzzle changes
  useEffect(() => {
    setCards(initialCards)
    setSelected([])
    setSolvedDifficulties([])
    setMistakesUsed(0)
    setHistory([])
    setGuessKeys([])
    setStatus('playing')
    setHintLevel(0)
    setToast(null)
    setCopied(false)
  }, [initialCards])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const saveStats = useCallback((next: UnlimitedStats) => {
    setStats(next)
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }, [])

  const recordOutcome = useCallback(
    (won: boolean, printDate: string) => {
      const solvedSet = new Set(stats.solvedDates)
      if (won) {
        solvedSet.add(printDate)
        const nextStreak = stats.streak + 1
        saveStats({
          solvedDates: Array.from(solvedSet),
          streak: nextStreak,
          bestStreak: Math.max(stats.bestStreak, nextStreak),
        })
      } else {
        saveStats({
          solvedDates: stats.solvedDates,
          streak: 0,
          bestStreak: stats.bestStreak,
        })
      }
    },
    [saveStats, stats]
  )

  const remainingCards = useMemo(() => {
    const solvedSet = new Set(solvedDifficulties)
    return cards.filter((c) => !solvedSet.has(c.difficulty))
  }, [cards, solvedDifficulties])

  if (!puzzle) return null

  const mistakesLeft = Math.max(0, MAX_MISTAKES - mistakesUsed)
  const isCurrentSolvedBefore = stats.solvedDates.includes(puzzle.printDate)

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

  const handleResetBoard = () => {
    setCards(initialCards)
    setSelected([])
    setSolvedDifficulties([])
    setMistakesUsed(0)
    setHistory([])
    setGuessKeys([])
    setStatus('playing')
    setHintLevel(0)
    setToast(null)
    setCopied(false)
  }

  const pickRandomUnsolved = () => {
    const solvedSet = new Set(stats.solvedDates)
    const unsolvedIndices = puzzles
      .map((p, idx) => ({ idx, solved: solvedSet.has(p.printDate) }))
      .filter((item) => !item.solved && item.idx !== puzzleIndex)
      .map((item) => item.idx)

    if (unsolvedIndices.length > 0) {
      const nextIdx = unsolvedIndices[Math.floor(Math.random() * unsolvedIndices.length)]
      setPuzzleIndex(nextIdx)
      return
    }

    if (puzzles.length > 1) {
      let nextIdx = Math.floor(Math.random() * puzzles.length)
      if (nextIdx === puzzleIndex) nextIdx = (puzzleIndex + 1) % puzzles.length
      setPuzzleIndex(nextIdx)
    }
  }

  const handleSubmit = () => {
    if (status !== 'playing' || selected.length !== 4) return

    const guessKey = [...selected].sort().join('|')
    if (guessKeys.includes(guessKey)) {
      setToast({ text: 'Already guessed that combination!', tone: 'info' })
      return
    }

    const pickedCards = selected
      .map((w) => cards.find((c) => c.content === w))
      .filter((c): c is BoardCard => Boolean(c))
    const pickedDiffs = pickedCards.map((c) => c.difficulty)

    const counts = new Map<ConnectionsDifficulty, number>()
    for (const d of pickedDiffs) {
      counts.set(d, (counts.get(d) ?? 0) + 1)
    }

    const nextGuessKeys = [...guessKeys, guessKey]
    const nextHistory = [...history, pickedDiffs]

    let matchedDiff: ConnectionsDifficulty | null = null
    let maxMatch = 0
    for (const [d, count] of counts.entries()) {
      if (count > maxMatch) maxMatch = count
      if (count === 4) matchedDiff = d
    }

    if (matchedDiff !== null) {
      const nextSolved = [...solvedDifficulties, matchedDiff]
      const won = nextSolved.length === sortedCategories.length

      setSolvedDifficulties(nextSolved)
      setSelected([])
      setGuessKeys(nextGuessKeys)
      setHistory(nextHistory)

      if (won) {
        setStatus('won')
        recordOutcome(true, puzzle.printDate)
        setToast({ text: 'Board cleared! Jump straight into your next puzzle.', tone: 'success' })
      } else {
        setToast({ text: `${BANNER_STYLES[matchedDiff].label} group found!`, tone: 'success' })
      }
      return
    }

    const nextMistakesUsed = mistakesUsed + 1
    setMistakesUsed(nextMistakesUsed)
    setGuessKeys(nextGuessKeys)
    setHistory(nextHistory)

    if (playMode === 'classic' && nextMistakesUsed >= MAX_MISTAKES) {
      const remainingDiffs = sortedCategories
        .map((c) => c.difficulty)
        .filter((d) => !solvedDifficulties.includes(d))
      setSolvedDifficulties([...solvedDifficulties, ...remainingDiffs])
      setSelected([])
      setStatus('lost')
      recordOutcome(false, puzzle.printDate)
      setToast({ text: 'Out of mistakes — solution revealed. Try the next board!', tone: 'warn' })
      return
    }

    if (maxMatch === 3) {
      setToast({ text: 'One away...', tone: 'warn' })
    } else {
      setToast({ text: 'Not quite — try a different quartet.', tone: 'info' })
    }
  }

  const handleRevealAll = () => {
    setSolvedDifficulties(sortedCategories.map((c) => c.difficulty))
    setSelected([])
    if (status === 'playing') setStatus('lost')
    setHintLevel(5)
  }

  const handleShare = async () => {
    const grid = history
      .map((row) => row.map((d) => BANNER_STYLES[d].emoji).join(''))
      .join('\n')
    const modeLabel = playMode === 'classic' ? 'Classic' : 'Relaxed'
    const text = `Connections Unlimited #${puzzle.id} (${modeLabel})\n${grid}\nPlay free: https://strandshint.app/connections-unlimited`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setToast({ text: 'Copy failed — please copy manually.', tone: 'info' })
    }
  }

  const progressiveHints = [
    {
      label: 'Hint 1: Yellow Anchor Word',
      text: `Start with the Yellow group — one of its four tiles is "${sortedCategories[0]?.cards[0]?.content ?? ''}".`,
    },
    {
      label: 'Hint 2: Yellow Theme',
      text: `Yellow category: "${sortedCategories[0]?.title ?? ''}".`,
    },
    {
      label: 'Hint 3: Green Theme',
      text: `Green category: "${sortedCategories[1]?.title ?? ''}".`,
    },
    {
      label: 'Hint 4: Blue & Purple Themes',
      text: `Blue: "${sortedCategories[2]?.title ?? ''}" · Purple: "${sortedCategories[3]?.title ?? ''}".`,
    },
  ]

  const displayedSolved = solvedDifficulties
    .map((d) => sortedCategories.find((c) => c.difficulty === d))
    .filter((c): c is (typeof sortedCategories)[number] => Boolean(c))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* ── Primary 4x4 Playable Game Board ── */}
      <div className="lg:col-span-8 rounded-2xl border border-purple-200/80 bg-card p-5 sm:p-6 shadow-sm dark:border-purple-900/40">
        {/* Toolbar: Puzzle Selector + Random Unsolved */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPuzzleIndex((i) => Math.min(puzzles.length - 1, i + 1))}
              disabled={puzzleIndex >= puzzles.length - 1}
              aria-label="Older puzzle"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold text-foreground">
                  Puzzle #{puzzle.id}
                </span>
                {isCurrentSolvedBefore && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Solved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {dayjs(puzzle.printDate).format('MMM D, YYYY')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPuzzleIndex((i) => Math.max(0, i - 1))}
              disabled={puzzleIndex <= 0}
              aria-label="Newer puzzle"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={pickRandomUnsolved}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-700"
          >
            <Dices className="h-3.5 w-3.5" />
            Random Unsolved
          </button>
        </div>

        {/* Toast area */}
        <div className="min-h-[28px] mb-2 flex items-center justify-center">
          {toast ? (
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
          ) : (
            <span className="text-xs text-muted-foreground">
              Select 4 words that share a hidden connection, then tap Submit.
            </span>
          )}
        </div>

        {/* Solved rows stacked cleanly */}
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

        {/* Active 4x4 word grid */}
        {remainingCards.length > 0 && (
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {remainingCards.map((card) => {
              const isSelected = selected.includes(card.content)
              return (
                <button
                  key={card.content}
                  type="button"
                  onClick={() => toggleCard(card.content)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[64px] sm:min-h-[72px] items-center justify-center rounded-xl border px-1.5 py-2 text-center text-[11px] sm:text-xs font-bold uppercase tracking-wide transition-all select-none ${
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

        {/* Mistakes indicator & Controls */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            {playMode === 'classic' ? (
              <>
                <span>Mistakes remaining:</span>
                <div
                  className="flex items-center gap-1.5"
                  aria-label={`${mistakesLeft} mistakes left`}
                >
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
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100/80 px-3 py-1 font-medium text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                <InfinityIcon className="h-3.5 w-3.5" />
                Relaxed Mode · {mistakesUsed} wrong {mistakesUsed === 1 ? 'guess' : 'guesses'}
              </span>
            )}
          </div>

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
                className="rounded-full bg-purple-600 px-6 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-700 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none disabled:cursor-not-allowed"
              >
                Submit
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={pickRandomUnsolved}
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-purple-700"
              >
                <Dices className="h-3.5 w-3.5" />
                Next Random Board
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-300 bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/30 dark:text-purple-300"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Share Result'}
              </button>
              <button
                type="button"
                onClick={handleResetBoard}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Right Companion Panel: Mode, Live Progress, On-Demand Spoiler-Free Hints ── */}
      <div className="lg:col-span-4 space-y-4">
        {/* Mode Switcher */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
            Game Mode
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPlayMode('classic')}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                playMode === 'classic'
                  ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-950/30'
                  : 'border-border bg-background hover:bg-muted/40'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Shield className="h-3.5 w-3.5 text-purple-600" />
                Classic
              </span>
              <span className="mt-0.5 text-[11px] text-muted-foreground">4 mistakes limit</span>
            </button>
            <button
              type="button"
              onClick={() => setPlayMode('relaxed')}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                playMode === 'relaxed'
                  ? 'border-purple-500 bg-purple-50/80 dark:bg-purple-950/30'
                  : 'border-border bg-background hover:bg-muted/40'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                <InfinityIcon className="h-3.5 w-3.5 text-purple-600" />
                Relaxed
              </span>
              <span className="mt-0.5 text-[11px] text-muted-foreground">Unlimited tries</span>
            </button>
          </div>
        </div>

        {/* Live Session Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Boards Cleared
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-foreground">
              {stats.solvedDates.length}
              <span className="text-xs font-normal text-muted-foreground">
                {' '}
                / {puzzles.length}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Flame className="h-3.5 w-3.5 text-rose-500" />
              Win Streak
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-foreground">
              {stats.streak}
              <span className="text-xs font-normal text-muted-foreground">
                {' '}
                (Best {stats.bestStreak})
              </span>
            </p>
          </div>
        </div>

        {/* On-Demand Spoiler-Free Hint Drawer */}
        <div className="rounded-2xl border border-purple-200/70 bg-card p-4 shadow-sm dark:border-purple-900/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span className="font-heading text-sm font-bold text-foreground">
                Spoiler-Free Hints
              </span>
            </div>
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-semibold text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
              {Math.min(hintLevel, 4)}/4
            </span>
          </div>

          <div className="space-y-2">
            {progressiveHints.map((hint, idx) =>
              idx < hintLevel ? (
                <div
                  key={hint.label}
                  className="rounded-xl bg-purple-50/80 px-3 py-2 text-xs leading-relaxed text-muted-foreground dark:bg-purple-950/30"
                >
                  <p className="font-semibold text-foreground">{hint.label}</p>
                  <p className="mt-0.5">{hint.text}</p>
                </div>
              ) : idx === hintLevel ? (
                <button
                  key={hint.label}
                  type="button"
                  onClick={() => setHintLevel(idx + 1)}
                  className="flex w-full items-center gap-2 rounded-xl border border-dashed border-purple-300 px-3 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-purple-500 hover:text-purple-700 dark:border-purple-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Unlock {hint.label}
                </button>
              ) : null
            )}

            {status === 'playing' && (
              <button
                type="button"
                onClick={handleRevealAll}
                className="mt-1 w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Stuck? Reveal Full Solution
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
