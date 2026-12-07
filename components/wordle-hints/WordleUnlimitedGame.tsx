'use client'

import type { WordlePuzzle } from '@/types/wordle-hint'
import dayjs from 'dayjs'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Dices,
  Eye,
  Flame,
  Lightbulb,
  Percent,
  RotateCcw,
  Share2,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'

export interface WordleUnlimitedGameProps {
  nytPuzzles: WordlePuzzle[]
  practiceWords: string[]
}

type TileStatus = 'empty' | 'tbd' | 'correct' | 'present' | 'absent'
type WordPool = 'nyt' | 'all'

interface ActiveEntry {
  word: string
  id?: number
  printDate?: string
  source: 'nyt' | 'practice'
}

interface UnlimitedStats {
  played: number
  won: number
  streak: number
  bestStreak: number
  solvedWords: string[]
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
]

const MAX_GUESSES = 6
const WORD_LENGTH = 5
const STATS_KEY = 'wordle-unlimited-stats-v1'

function evaluateGuess(guess: string, target: string): TileStatus[] {
  const result: TileStatus[] = Array(WORD_LENGTH).fill('absent')
  const remaining: Record<string, number> = {}

  for (const ch of target) {
    remaining[ch] = (remaining[ch] ?? 0) + 1
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct'
      remaining[guess[i]] -= 1
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (result[i] === 'absent' && (remaining[guess[i]] ?? 0) > 0) {
      result[i] = 'present'
      remaining[guess[i]] -= 1
    }
  }

  return result
}

function validateHardMode(
  guess: string,
  previousGuesses: string[],
  target: string
): string | null {
  if (previousGuesses.length === 0) return null
  const lastGuess = previousGuesses[previousGuesses.length - 1]
  const lastEval = evaluateGuess(lastGuess, target)

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (lastEval[i] === 'correct' && guess[i] !== lastGuess[i]) {
      return `Hard Mode: position ${i + 1} must be ${lastGuess[i]}`
    }
  }

  const requiredCounts: Record<string, number> = {}
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (lastEval[i] === 'correct' || lastEval[i] === 'present') {
      requiredCounts[lastGuess[i]] = (requiredCounts[lastGuess[i]] ?? 0) + 1
    }
  }

  const guessCounts: Record<string, number> = {}
  for (const ch of guess) {
    guessCounts[ch] = (guessCounts[ch] ?? 0) + 1
  }

  for (const [ch, minCount] of Object.entries(requiredCounts)) {
    if ((guessCounts[ch] ?? 0) < minCount) {
      return `Hard Mode: guess must contain ${ch}`
    }
  }

  return null
}

const TILE_CLASS: Record<TileStatus, string> = {
  empty: 'border-2 border-border bg-background text-foreground',
  tbd: 'border-2 border-slate-500 bg-background text-foreground dark:border-slate-400',
  correct: 'border-2 border-emerald-600 bg-emerald-600 text-white',
  present: 'border-2 border-amber-500 bg-amber-500 text-white',
  absent: 'border-2 border-slate-500 bg-slate-500 text-white dark:border-slate-600 dark:bg-slate-600',
}

const KEY_CLASS: Record<TileStatus | 'unused', string> = {
  unused: 'bg-muted text-foreground hover:bg-muted/80',
  empty: 'bg-muted text-foreground hover:bg-muted/80',
  tbd: 'bg-muted text-foreground hover:bg-muted/80',
  correct: 'bg-emerald-600 text-white hover:bg-emerald-700',
  present: 'bg-amber-500 text-white hover:bg-amber-600',
  absent: 'bg-slate-500 text-white opacity-80',
}

export function WordleUnlimitedGame({
  nytPuzzles,
  practiceWords,
}: WordleUnlimitedGameProps) {
  const nytEntries = useMemo<ActiveEntry[]>(
    () =>
      nytPuzzles
        .filter((p) => p.answer && p.answer.length === 5)
        .map((p) => ({
          word: p.answer.toUpperCase(),
          id: p.id,
          printDate: p.printDate,
          source: 'nyt',
        })),
    [nytPuzzles]
  )

  const allEntries = useMemo<ActiveEntry[]>(() => {
    const seen = new Set(nytEntries.map((e) => e.word))
    const extras: ActiveEntry[] = []
    for (const raw of practiceWords) {
      const w = raw.toUpperCase().trim()
      if (w.length === 5 && /^[A-Z]{5}$/.test(w) && !seen.has(w)) {
        seen.add(w)
        extras.push({ word: w, source: 'practice' })
      }
    }
    return [...nytEntries, ...extras]
  }, [nytEntries, practiceWords])

  const [pool, setPool] = useState<WordPool>('nyt')
  const [entryIndex, setEntryIndex] = useState(0)
  const [hardMode, setHardMode] = useState(false)
  const [stats, setStats] = useState<UnlimitedStats>({
    played: 0,
    won: 0,
    streak: 0,
    bestStreak: 0,
    solvedWords: [],
  })

  const activeList = pool === 'nyt' ? nytEntries : allEntries
  const currentEntry = activeList[entryIndex] ?? activeList[0]
  const target = currentEntry?.word ?? 'CRANE'

  const [guesses, setGuesses] = useState<string[]>([])
  const [currentGuess, setCurrentGuess] = useState('')
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [hintLevel, setHintLevel] = useState(0)
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'warn' | 'success' } | null>(
    null
  )
  const [copied, setCopied] = useState(false)

  // Hydrate stats from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STATS_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as UnlimitedStats
        setStats({
          played: typeof parsed.played === 'number' ? parsed.played : 0,
          won: typeof parsed.won === 'number' ? parsed.won : 0,
          streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
          bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
          solvedWords: Array.isArray(parsed.solvedWords) ? parsed.solvedWords : [],
        })
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  // Reset board cleanly on word switch
  useEffect(() => {
    setGuesses([])
    setCurrentGuess('')
    setStatus('playing')
    setHintLevel(0)
    setToast(null)
    setCopied(false)
  }, [entryIndex, pool])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const persistStats = useCallback((next: UnlimitedStats) => {
    setStats(next)
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage errors
    }
  }, [])

  const recordFinish = useCallback(
    (won: boolean, word: string) => {
      const solvedSet = new Set(stats.solvedWords)
      if (won) solvedSet.add(word)
      const nextStreak = won ? stats.streak + 1 : 0
      persistStats({
        played: stats.played + 1,
        won: stats.won + (won ? 1 : 0),
        streak: nextStreak,
        bestStreak: Math.max(stats.bestStreak, nextStreak),
        solvedWords: Array.from(solvedSet),
      })
    },
    [persistStats, stats]
  )

  const handleKey = useCallback(
    (rawKey: string) => {
      if (status !== 'playing') return
      const key = rawKey.toUpperCase()

      if (key === 'BACKSPACE' || key === '⌫') {
        setCurrentGuess((prev) => prev.slice(0, -1))
        return
      }

      if (key === 'ENTER') {
        if (currentGuess.length < WORD_LENGTH) {
          setToast({ text: 'Word must be 5 letters', tone: 'info' })
          return
        }
        if (!/^[A-Z]{5}$/.test(currentGuess)) {
          setToast({ text: 'Use letters A–Z only', tone: 'info' })
          return
        }

        if (hardMode) {
          const err = validateHardMode(currentGuess, guesses, target)
          if (err) {
            setToast({ text: err, tone: 'warn' })
            return
          }
        }

        const nextGuesses = [...guesses, currentGuess]
        const won = currentGuess === target
        const lost = !won && nextGuesses.length >= MAX_GUESSES
        const nextStatus: 'playing' | 'won' | 'lost' = won ? 'won' : lost ? 'lost' : 'playing'

        setGuesses(nextGuesses)
        setCurrentGuess('')
        setStatus(nextStatus)

        if (won) {
          recordFinish(true, target)
          setToast({
            text: `Solved in ${nextGuesses.length}/${MAX_GUESSES}! Launch the next word.`,
            tone: 'success',
          })
        } else if (lost) {
          recordFinish(false, target)
          setToast({ text: `The word was ${target}. Try another round!`, tone: 'warn' })
        }
        return
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key)
      }
    },
    [currentGuess, guesses, hardMode, recordFinish, status, target]
  )

  // Physical keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
        return
      }
      if (e.key === 'Enter' || e.key === 'Backspace' || /^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKey])

  const pickRandomUnsolved = () => {
    const solvedSet = new Set(stats.solvedWords)
    const unsolvedIndices = activeList
      .map((item, idx) => ({ idx, solved: solvedSet.has(item.word) }))
      .filter((x) => !x.solved && x.idx !== entryIndex)
      .map((x) => x.idx)

    if (unsolvedIndices.length > 0) {
      const nextIdx = unsolvedIndices[Math.floor(Math.random() * unsolvedIndices.length)]
      setEntryIndex(nextIdx)
      return
    }
    if (activeList.length > 1) {
      let nextIdx = Math.floor(Math.random() * activeList.length)
      if (nextIdx === entryIndex) nextIdx = (entryIndex + 1) % activeList.length
      setEntryIndex(nextIdx)
    }
  }

  const handleReset = () => {
    setGuesses([])
    setCurrentGuess('')
    setStatus('playing')
    setHintLevel(0)
    setToast(null)
    setCopied(false)
  }

  const handleShare = async () => {
    const score = status === 'won' ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`
    const emojiMap: Record<TileStatus, string> = {
      correct: '🟩',
      present: '🟨',
      absent: '⬛',
      empty: '⬜',
      tbd: '⬜',
    }
    const grid = guesses
      .map((g) => evaluateGuess(g, target).map((s) => emojiMap[s]).join(''))
      .join('\n')
    const label = currentEntry?.id ? `#${currentEntry.id}` : 'Practice'
    const modeTag = hardMode ? '*' : ''
    const text = `Wordle Unlimited ${label} ${score}${modeTag}\n${grid}\nPlay free: https://strandshint.app/wordle-unlimited`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setToast({ text: 'Copy failed — please copy manually.', tone: 'info' })
    }
  }

  const keyStatuses: Record<string, TileStatus> = {}
  const priority: Record<TileStatus, number> = {
    empty: 0,
    tbd: 1,
    absent: 2,
    present: 3,
    correct: 4,
  }
  for (const g of guesses) {
    const evals = evaluateGuess(g, target)
    for (let i = 0; i < WORD_LENGTH; i++) {
      const ch = g[i]
      const st = evals[i]
      if (!keyStatuses[ch] || priority[st] > priority[keyStatuses[ch]]) {
        keyStatuses[ch] = st
      }
    }
  }

  const vowelCount = (target.match(/[AEIOU]/g) || []).length
  const hasDouble = new Set(target).size < WORD_LENGTH
  const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0
  const isCurrentSolved = stats.solvedWords.includes(target)

  const progressiveHints = [
    {
      label: 'Hint 1: Vowels & Double Letters',
      text: `This 5-letter word has ${vowelCount} vowel${vowelCount === 1 ? '' : 's'} and ${hasDouble ? 'contains a repeated letter.' : 'uses 5 unique letters (no repeats).'}`,
    },
    {
      label: 'Hint 2: Starting Letter',
      text: `The hidden word begins with the letter "${target[0]}".`,
    },
    {
      label: 'Hint 3: Ending Letter',
      text: `The word ends with "${target[4]}" — giving the frame ${target[0]} _ _ _ ${target[4]}.`,
    },
    {
      label: 'Hint 4: Reveal Answer',
      text: `The answer for this round is "${target}".`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* ── Primary 6×5 Playable Wordle Board ── */}
      <div className="lg:col-span-7 rounded-2xl border border-emerald-200/80 bg-card p-5 sm:p-6 shadow-sm dark:border-emerald-900/40">
        {/* Top puzzle switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEntryIndex((i) => Math.min(activeList.length - 1, i + 1))}
              disabled={entryIndex >= activeList.length - 1}
              aria-label="Previous word"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading text-sm font-bold text-foreground">
                  {currentEntry?.id ? `NYT Wordle #${currentEntry.id}` : `Practice #${entryIndex + 1}`}
                </span>
                {isCurrentSolved && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Solved
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {currentEntry?.printDate
                  ? dayjs(currentEntry.printDate).format('MMM D, YYYY')
                  : 'Curated 5-letter pool'}{' '}
                · {hardMode ? 'Hard Mode' : 'Normal Mode'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEntryIndex((i) => Math.max(0, i - 1))}
              disabled={entryIndex <= 0}
              aria-label="Next word"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset current board"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={pickRandomUnsolved}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <Dices className="h-3.5 w-3.5" />
              New Random Word
            </button>
          </div>
        </div>

        {/* Toast */}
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
              Type any 5-letter word and press Enter — 6 tries to solve.
            </span>
          )}
        </div>

        {/* 6x5 Tile Grid */}
        <div className="mx-auto flex w-fit flex-col gap-1.5 mb-4">
          {Array.from({ length: MAX_GUESSES }).map((_, rowIdx) => {
            const submitted = guesses[rowIdx]
            const isCurrent = rowIdx === guesses.length && status === 'playing'
            const evals = submitted ? evaluateGuess(submitted, target) : null

            return (
              <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: WORD_LENGTH }).map((__, colIdx) => {
                  const letter = submitted
                    ? submitted[colIdx]
                    : isCurrent
                      ? currentGuess[colIdx] || ''
                      : ''
                  const tileStatus: TileStatus = evals
                    ? evals[colIdx]
                    : letter
                      ? 'tbd'
                      : 'empty'

                  return (
                    <div
                      key={colIdx}
                      className={`flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-lg font-heading text-xl font-bold uppercase transition-colors select-none ${TILE_CLASS[tileStatus]}`}
                    >
                      {letter}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        {/* QWERTY Keyboard */}
        <div className="space-y-1.5 select-none">
          {KEYBOARD_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1">
              {row.map((key) => {
                const isWide = key === 'ENTER' || key === '⌫'
                const st = keyStatuses[key] ?? 'unused'
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKey(key)}
                    className={`flex h-10 sm:h-11 items-center justify-center rounded-md font-semibold transition-colors ${
                      isWide
                        ? 'px-2.5 sm:px-3.5 text-[11px] sm:text-xs'
                        : 'w-7 sm:w-9 text-xs sm:text-sm'
                    } ${KEY_CLASS[st]}`}
                  >
                    {key}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* End-of-round actions */}
        {status !== 'playing' && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={pickRandomUnsolved}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <Dices className="h-3.5 w-3.5" />
              Next Random Word
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Share Result'}
            </button>
          </div>
        )}
      </div>

      {/* ── Right Companion Panel: Mode, Word Pool, Stats, Spoiler-Free Hints ── */}
      <div className="lg:col-span-5 space-y-4">
        {/* Mode & Pool Controls */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Difficulty Mode
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHardMode(false)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                  !hardMode
                    ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                    : 'border-border bg-background hover:bg-muted/40'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  Normal Mode
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  Any 5-letter guess
                </span>
              </button>
              <button
                type="button"
                onClick={() => setHardMode(true)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all ${
                  hardMode
                    ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                    : 'border-border bg-background hover:bg-muted/40'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Shield className="h-3.5 w-3.5 text-amber-600" />
                  Hard Mode
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  Must reuse clues
                </span>
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Word Pool
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPool('nyt')
                  setEntryIndex(0)
                }}
                className={`rounded-xl border px-3 py-2 text-left transition-all ${
                  pool === 'nyt'
                    ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                    : 'border-border bg-background hover:bg-muted/40'
                }`}
              >
                <p className="text-xs font-bold text-foreground">Past NYT Archive</p>
                <p className="text-[11px] text-muted-foreground">{nytEntries.length}+ real words</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPool('all')
                  setEntryIndex(0)
                }}
                className={`rounded-xl border px-3 py-2 text-left transition-all ${
                  pool === 'all'
                    ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/30'
                    : 'border-border bg-background hover:bg-muted/40'
                }`}
              >
                <p className="text-xs font-bold text-foreground">All Practice</p>
                <p className="text-[11px] text-muted-foreground">{allEntries.length}+ words</p>
              </button>
            </div>
          </div>
        </div>

        {/* Session Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Solved
            </div>
            <p className="mt-1 font-heading text-lg font-bold text-foreground">{stats.won}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Percent className="h-3.5 w-3.5 text-emerald-600" />
              Win Rate
            </div>
            <p className="mt-1 font-heading text-lg font-bold text-foreground">{winRate}%</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Flame className="h-3.5 w-3.5 text-rose-500" />
              Streak
            </div>
            <p className="mt-1 font-heading text-lg font-bold text-foreground">
              {stats.streak}
              <span className="text-[11px] font-normal text-muted-foreground">
                {' '}
                / {stats.bestStreak}
              </span>
            </p>
          </div>
        </div>

        {/* 4-Step Spoiler-Free Hint Drawer */}
        <div className="rounded-2xl border border-emerald-200/70 bg-card p-4 shadow-sm dark:border-emerald-900/40">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <span className="font-heading text-sm font-bold text-foreground">
                Spoiler-Free Hints
              </span>
            </div>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              {hintLevel}/{progressiveHints.length}
            </span>
          </div>

          <div className="space-y-2">
            {progressiveHints.map((hint, idx) =>
              idx < hintLevel ? (
                <div
                  key={hint.label}
                  className="rounded-xl bg-emerald-50/80 px-3 py-2 text-xs leading-relaxed text-muted-foreground dark:bg-emerald-950/30"
                >
                  <p className="font-semibold text-foreground">{hint.label}</p>
                  <p className="mt-0.5">{hint.text}</p>
                </div>
              ) : idx === hintLevel ? (
                <button
                  key={hint.label}
                  type="button"
                  onClick={() => setHintLevel(idx + 1)}
                  className="flex w-full items-center gap-2 rounded-xl border border-dashed border-emerald-300 px-3 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-emerald-500 hover:text-emerald-700 dark:border-emerald-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Unlock {hint.label}
                </button>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
