'use client'

import type { WordlePuzzle } from '@/types/wordle-hint'
import { Check, Eye, Gamepad2, RotateCcw, Share2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

interface WordleDailyBoardProps {
  puzzle: WordlePuzzle
  heading?: string
}

type TileStatus = 'empty' | 'tbd' | 'correct' | 'present' | 'absent'

interface SavedWordleState {
  guesses: string[]
  status: 'playing' | 'won' | 'lost'
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫'],
]

const MAX_GUESSES = 6
const WORD_LENGTH = 5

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

export function WordleDailyBoard({
  puzzle,
  heading = "Play Today's Wordle Board",
}: WordleDailyBoardProps) {
  const target = puzzle.answer.toUpperCase()
  const storageKey = `wordle-play-v1:${puzzle.printDate}`

  const [mode, setMode] = useState<'play' | 'reveal'>('play')
  const [guesses, setGuesses] = useState<string[]>([])
  const [currentGuess, setCurrentGuess] = useState('')
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [toast, setToast] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Hydrate saved progress per puzzle date
  useEffect(() => {
    setMode('play')
    setCurrentGuess('')
    setToast(null)
    setCopied(false)

    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const saved = JSON.parse(raw) as SavedWordleState
        if (Array.isArray(saved.guesses)) {
          setGuesses(saved.guesses)
          setStatus(saved.status || 'playing')
          return
        }
      }
    } catch {
      // Ignore storage errors
    }

    setGuesses([])
    setStatus('playing')
  }, [storageKey])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const persist = useCallback(
    (next: SavedWordleState) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
    },
    [storageKey]
  )

  const handleKey = useCallback(
    (rawKey: string) => {
      if (mode !== 'play' || status !== 'playing') return
      const key = rawKey.toUpperCase()

      if (key === 'BACKSPACE' || key === '⌫') {
        setCurrentGuess((prev) => prev.slice(0, -1))
        return
      }

      if (key === 'ENTER') {
        if (currentGuess.length < WORD_LENGTH) {
          setToast('Not enough letters')
          return
        }
        if (!/^[A-Z]{5}$/.test(currentGuess)) {
          setToast('Use letters A–Z only')
          return
        }

        const nextGuesses = [...guesses, currentGuess]
        const won = currentGuess === target
        const lost = !won && nextGuesses.length >= MAX_GUESSES
        const nextStatus: 'playing' | 'won' | 'lost' = won ? 'won' : lost ? 'lost' : 'playing'

        setGuesses(nextGuesses)
        setCurrentGuess('')
        setStatus(nextStatus)
        persist({ guesses: nextGuesses, status: nextStatus })

        if (won) {
          setToast(`Solved in ${nextGuesses.length}/${MAX_GUESSES}!`)
        } else if (lost) {
          setToast(`The word was ${target}`)
        }
        return
      }

      if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess((prev) => prev + key)
      }
    },
    [currentGuess, guesses, mode, persist, status, target]
  )

  // Physical keyboard support (ignoring form inputs)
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

  // Compute keyboard letter colors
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
      const nextSt = evals[i]
      if (!keyStatuses[ch] || priority[nextSt] > priority[keyStatuses[ch]]) {
        keyStatuses[ch] = nextSt
      }
    }
  }

  const handleReset = () => {
    setGuesses([])
    setCurrentGuess('')
    setStatus('playing')
    setToast(null)
    setCopied(false)
    try {
      window.localStorage.removeItem(storageKey)
    } catch {
      // Ignore
    }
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
    const text = `Wordle #${puzzle.id} ${score}\n${grid}\nPlay free: https://strandshint.app/wordle-hint-today`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setToast('Copy failed — please copy manually.')
    }
  }

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-card p-5 sm:p-6 shadow-sm dark:border-emerald-900/40">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">{heading}</h2>
          <p className="text-xs text-muted-foreground">
            Type or tap letters to guess today&apos;s 5-letter word in 6 tries.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setMode('play')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'play'
                ? 'bg-emerald-600 text-white shadow-sm'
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
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Reveal Answer
          </button>
        </div>
      </div>

      {/* Toast */}
      <div className="min-h-[26px] mb-2 flex items-center justify-center">
        {toast && (
          <span
            role="status"
            className="inline-flex items-center rounded-full bg-slate-800 px-3.5 py-1 text-xs font-semibold text-white shadow-sm"
          >
            {toast}
          </span>
        )}
      </div>

      {mode === 'reveal' ? (
        <div className="py-10 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Wordle #{puzzle.id} Answer
          </p>
          <div className="flex justify-center gap-2">
            {target.split('').map((ch, idx) => (
              <div
                key={idx}
                className="flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-xl bg-emerald-600 font-heading text-2xl font-bold text-white shadow-sm"
              >
                {ch}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMode('play')}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Back to Play Board
          </button>
        </div>
      ) : (
        <>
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
                        className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg font-heading text-xl font-bold uppercase transition-colors select-none ${TILE_CLASS[tileStatus]}`}
                      >
                        {letter}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>

          {/* On-screen QWERTY Keyboard */}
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
                      className={`flex h-10 items-center justify-center rounded-md font-semibold transition-colors ${
                        isWide
                          ? 'px-2.5 sm:px-3 text-[11px] sm:text-xs'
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

          {/* Win/Loss actions */}
          {status !== 'playing' && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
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
        </>
      )}
    </div>
  )
}
