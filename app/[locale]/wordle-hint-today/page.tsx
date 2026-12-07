import { WordleHintCard } from '@/components/wordle-hints/WordleHintCard'
import { WordleAnswerReveal } from '@/components/wordle-hints/WordleAnswerReveal'
import { WordleDailyBoard } from '@/components/wordle-hints/WordleDailyBoard'
import { WordlePuzzleCardCompact } from '@/components/wordle-hints/WordlePuzzleCard'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import { getLatestWordle, getRecentWordles } from '@/lib/wordle-hints-data'
import { analyzeWord, generateStrategyTips, generateFAQ } from '@/lib/wordle-analysis'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import dayjs from 'dayjs'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Grid3X3,
  Lightbulb,
  Target,
  Trophy,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

type Params = Promise<{ locale: string }>

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  const puzzle = await getLatestWordle()
  const shortDate = puzzle ? dayjs(puzzle.printDate).format('MMM D, YYYY') : 'Today'
  const title = puzzle
    ? `Wordle Hint Today (${shortDate}, #${puzzle.id}) — Clues & Answer`
    : "Wordle Hint Today — Progressive Clues & Answer"
  const description = puzzle
    ? `Need a Wordle hint today? Get five spoiler-free clues, letter analysis, and today's 5-letter answer for NYT Wordle #${puzzle.id} (${shortDate}).`
    : "Get a spoiler-free Wordle hint today with five progressive clue levels, letter analysis, and today's NYT Wordle answer."

  return constructMetadata({
    page: 'WordleHintToday',
    title,
    description,
    keywords: [
      'wordle hint today',
      'wordle hint',
      'wordle answer today',
      'nyt wordle hint',
      'wordle hints',
      'wordle help today',
      'daily wordle answer',
    ],
    locale: locale as Locale,
    path: '/wordle-hint-today',
    canonicalUrl: '/wordle-hint-today',
  })
}

const TOP_STARTING_WORDS = [
  { word: 'CRANE', reason: 'Covers C, R, A, N, E — five of the most common Wordle letters' },
  { word: 'SLATE', reason: 'S, L, A, T, E — great vowel and consonant spread' },
  { word: 'TRACE', reason: 'T, R, A, C, E — all unique high-frequency letters' },
  { word: 'ADIEU', reason: 'Covers four vowels at once: A, D, I, E, U' },
  { word: 'RAISE', reason: 'R, A, I, S, E — three vowels plus common consonants' },
  { word: 'STARE', reason: 'S, T, A, R, E — reliable opener used by many players' },
  { word: 'ARISE', reason: 'A, R, I, S, E — covers the top vowels efficiently' },
  { word: 'TEARS', reason: 'T, E, A, R, S — all very frequent in 5-letter words' },
]

// Evergreen questions about the game. Today's word-specific Q&A is generated
// per request and merged in below, so the list changes with each answer.
const GENERAL_FAQ_ITEMS = [
  {
    question: 'How should I use a Wordle hint today without spoiling the answer?',
    answer:
      'Work through our Wordle hint today card from top to bottom: check vowel count and whether any letter repeats first, then reveal the opening letter only if you are down to guess 4 or 5. Leave the Full Answer toggle closed until you want confirmation.',
  },
  {
    question: 'What time does the new Wordle hint today reset?',
    answer:
      'NYT Wordle resets at midnight in your local time zone, and our Wordle hint today page updates automatically to match the latest official daily puzzle.',
  },
  {
    question: 'How many guesses do you get in NYT Wordle?',
    answer:
      'You get 6 guesses to identify the hidden 5-letter English word. Green tiles mark the right letter in the exact spot, yellow marks a right letter in the wrong spot, and gray rules the letter out.',
  },
  {
    question: 'What is the best starting word to pair with a Wordle hint today?',
    answer:
      'Openers like CRANE, SLATE, TRACE, and RAISE test five distinct high-frequency letters on turn one. If your opener comes back mostly gray, checking one gentle Wordle hint today helps you pivot cleanly on guess two.',
  },
  {
    question: 'Why do repeated letters break so many Wordle streaks?',
    answer:
      'Most solvers assume five unique letters until guess 4 or 5. Checking our repeated-letter Wordle hint today early prevents wasted turns when a word doubles up on a common vowel or consonant.',
  },
]

export default async function WordleHintTodayPage({ params }: { params: Params }) {
  await params
  const puzzle = await getLatestWordle()
  const recentPuzzles = await getRecentWordles(8)

  const formattedDate = puzzle ? dayjs(puzzle.printDate).format('MMMM D, YYYY') : 'Today'
  const analysis = puzzle ? analyzeWord(puzzle.answer) : null
  const strategyTips = puzzle ? generateStrategyTips(puzzle.answer) : []
  const faqItems = puzzle
    ? [...generateFAQ(puzzle), ...GENERAL_FAQ_ITEMS]
    : []

  const letterVariants = [4, 5, 6, 7, 8, 9, 10, 11]

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', url: BASE_URL },
            { name: 'Wordle Hint Today', url: `${BASE_URL}/wordle-hint-today` },
          ])}
        />
        <JsonLd
          data={faqPageSchema(
            faqItems.map((f) => ({ question: f.question, answer: f.answer }))
          )}
        />

        {/* Header (Light, Spoiler-Free) */}
        <header className="mb-6 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 p-6 sm:p-7 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-emerald-950/10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              NYT Wordle
            </span>
            {puzzle && (
              <span className="rounded-full border border-emerald-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-foreground dark:border-emerald-800/40 dark:bg-zinc-900/60">
                Puzzle #{puzzle.id}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white/80 px-3 py-1 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              {formattedDate}
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Wordle Hint Today — {formattedDate} (Puzzle #{puzzle?.id ?? 'Today'})
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl">
            Play today&apos;s 5-letter board right here or unlock a spoiler-free{' '}
            <strong className="text-foreground">Wordle hint today</strong> — from vowel count and
            repeated letters to the opening letter and full answer.
          </p>
        </header>

        {!puzzle ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Grid3X3 className="mx-auto h-12 w-12 text-emerald-400 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Puzzle Data Coming Soon</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We&apos;re setting up Wordle puzzle data. Check back soon, or use our Wordle Solver in the meantime.
            </p>
            <Link
              href="/wordle-solver"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              Try the Wordle Solver
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* ── Above-the-Fold 2-Column Workspace: Playable Board + Progressive Hints ── */}
            <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7">
                <WordleDailyBoard
                  puzzle={puzzle}
                  heading={`Play Today's Wordle #${puzzle.id}`}
                />
              </div>
              <div className="lg:col-span-5 space-y-4">
                <div className="space-y-2.5">
                  <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    Progressive Hints (Spoiler-Free)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Reveal clues one at a time — stop as soon as you have enough to solve it yourself.
                  </p>
                  <WordleHintCard puzzle={puzzle} />
                </div>
                <div className="space-y-2">
                  <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                    <Target className="h-4 w-4 text-emerald-600" />
                    Full Answer
                  </h3>
                  <WordleAnswerReveal puzzle={puzzle} />
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Main content */}
              <div className="lg:col-span-2 space-y-6">

              {/* Word Analysis */}
              {analysis && (
                <section className="rounded-xl border border-border bg-card overflow-hidden">
                  <div className="px-6 py-4 border-b border-border">
                    <h2 className="font-heading text-lg font-bold text-foreground">
                      Word Analysis
                    </h2>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
                      {[
                        { label: 'Letters', value: puzzle.answer.length },
                        { label: 'Vowels', value: analysis.vowels },
                        { label: 'Consonants', value: analysis.consonants },
                        { label: 'Unique', value: analysis.unique },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-lg bg-emerald-50 p-3 text-center">
                          <p className="text-2xl font-bold text-emerald-700">{stat.value}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-muted/50">
                            <th className="px-4 py-2 text-left font-semibold text-foreground">Position</th>
                            <th className="px-4 py-2 text-left font-semibold text-foreground">Letter</th>
                            <th className="px-4 py-2 text-left font-semibold text-foreground">Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          {puzzle.answer.split('').map((letter, i) => {
                            const isVowel = 'AEIOU'.includes(letter)
                            return (
                              <tr key={i} className="border-t border-border">
                                <td className="px-4 py-2 text-muted-foreground">Position {i + 1}</td>
                                <td className="px-4 py-2 font-bold text-foreground uppercase">{letter}</td>
                                <td className="px-4 py-2">
                                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${isVowel ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {isVowel ? 'Vowel' : 'Consonant'}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                    {analysis.hasDouble && (
                      <p className="mt-3 text-sm text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                        ⚠️ This word contains a repeated letter — a common Wordle trap!
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Strategy Tips */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-3">
                  Wordle Hint Today: Strategy Tips for Puzzle #{puzzle.id}
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Tailored deduction advice for {formattedDate} — pair these clues with our{' '}
                  <strong className="text-foreground">Wordle hint today</strong> ladder to save your
                  streak:
                </p>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {strategyTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Step-by-Step Hint Guide & Streak-Saving Tactics */}
              <section className="rounded-xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-2">
                    How to Use a Wordle Hint Today Without Ruining Your Solve
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    With only six guesses on the board, knowing when to check a gentle{' '}
                    <strong className="text-foreground">Wordle hint today</strong> makes the
                    difference between protecting a 100-day streak and stumbling into a rhyming trap.
                    Follow this four-step routine whenever puzzle #{puzzle.id} slows you down:
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      title: '1. Confirm Vowels & Doubles First',
                      body: 'Before revealing any letters, check vowel count and whether today’s word repeats a letter. That single Wordle hint today eliminates hundreds of impossible guesses immediately.',
                    },
                    {
                      title: '2. Avoid Rhyming Trap Loops (Hard Mode)',
                      body: 'When four green tiles lock in (such as _IGHT or _ATCH) with multiple candidates left, burn one burner guess containing three or four candidate consonants instead of guessing blindly one by one.',
                    },
                    {
                      title: '3. Reveal Only the Starting Letter on Guess 4',
                      body: 'Still split between three strong candidates? Open just the first-letter Wordle hint today rather than jumping straight to the full 5-letter answer.',
                    },
                    {
                      title: '4. Cross-Check with Our Interactive Wordle Solver',
                      body: 'If you want to see every remaining valid English word that matches your exact green, yellow, and gray tiles, plug your board into our free Wordle Solver tool.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl border border-border bg-muted/20 p-4">
                      <h3 className="font-heading text-sm font-bold text-emerald-700 dark:text-emerald-300 mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground border-t border-border pt-4">
                  <h3 className="font-heading text-base font-bold text-foreground">
                    Why Our Wordle Hint Today Covers Letter Structure
                  </h3>
                  <p>
                    A good <strong className="text-foreground">Wordle hint today</strong> does more
                    than drop a vague synonym — it highlights structural clues like vowel placement,
                    uncommon consonants (J, Q, X, Z, V, K), and double-letter traps. Because NYT
                    Wordle answers are drawn from common everyday 5-letter words without plural -S
                    endings, structural hints narrow the field cleanly while keeping the “aha”
                    moment intact.
                  </p>
                  <p>
                    Want to verify whether your favorite guess already appeared in a previous month?
                    Browse our complete{' '}
                    <Link
                      href="/wordle-hint"
                      className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      NYT Wordle Archive
                    </Link>
                    , or test your remaining letters in our{' '}
                    <Link
                      href="/wordle-solver"
                      className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      Wordle Solver
                    </Link>
                    .
                  </p>
                </div>
              </section>

              {/* Daily Wordle Guess Progression Guide */}
              <section className="rounded-xl border border-border bg-card p-6 space-y-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-2">
                    Wordle Hint Today: Turn-by-Turn Guess Progression
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Combining disciplined opening moves with a well-timed{' '}
                    <strong className="text-foreground">Wordle hint today</strong> keeps your
                    average solve around 3–4 guesses even on tricky boards. Here is how top daily
                    players pace all six rows on puzzle #{puzzle.id}:
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      title: 'Guess 1: Map High-Frequency Letters',
                      body: 'Open with five unique common letters like CRANE, SLATE, or RAISE. Your first row is purely diagnostic — hitting even two yellow tiles cuts the remaining dictionary by more than 85%.',
                    },
                    {
                      title: 'Guess 2: Cover Fresh Vowels & Consonants',
                      body: 'If guess 1 returns mostly gray squares, resist re-testing locked letters. Play five fresh letters (such as DOUBT, CLIMB, or POUTY) before opening any Wordle hint today.',
                    },
                    {
                      title: 'Guess 3: Reposition Yellows & Check Doubles',
                      body: 'Move every yellow tile into a brand-new column and watch for repeated letters — roughly 15% of NYT Wordle solutions repeat a vowel or consonant. Checking our vowel-count Wordle hint today clarifies this fast.',
                    },
                    {
                      title: 'Guesses 4–6: Break Rhyming Traps Safely',
                      body: 'When multiple rhyming words survive (_IGHT, _ATCH, _OUND), test their competing consonants together in one elimination guess or check a single spoiler-free Wordle hint today before locking your final row.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl border border-border bg-muted/20 p-4">
                      <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                    </div>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Bookmark this <strong className="text-foreground">Wordle hint today</strong> page
                  for clean midnight-ET updates every day — zero cluttered pop-ups, progressive
                  clue toggles, and instant access to our{' '}
                  <Link
                    href="/wordle-solver"
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Wordle Solver
                  </Link>{' '}
                  whenever you want to verify exact remaining candidates.
                </p>
              </section>

              {/* Best Starting Words */}
              <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    Best Starting Words
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="px-4 py-3 text-left font-semibold text-foreground">#</th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Word</th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Why It Works</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TOP_STARTING_WORDS.map((w, i) => (
                        <tr key={w.word} className="border-t border-border hover:bg-muted/30">
                          <td className="px-4 py-3 text-muted-foreground font-medium">{i + 1}</td>
                          <td className="px-4 py-3">
                            <span className="font-bold text-emerald-700 font-mono uppercase tracking-wider">
                              {w.word}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{w.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* FAQ */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                  Wordle Hint Today — Frequently Asked Questions
                </h2>
                <div className="divide-y divide-border">
                  {faqItems.map((item, i) => (
                    <details key={i} className="group py-4 first:pt-0 last:pb-0">
                      <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-foreground hover:text-emerald-600 list-none">
                        {item.question}
                        <span className="shrink-0 text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
                      </summary>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>

              {/* Play Wordle Variants */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-2">
                  Play Wordle with Different Word Lengths
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Want more challenge? Try Wordle variants with 4 to 11 letters — each with a different word list and difficulty level.
                </p>
                <div className="flex flex-wrap gap-2">
                  {letterVariants.map((n) => (
                    <Link
                      key={n}
                      href={`/${n}-letters`}
                      className="rounded-lg border border-border bg-muted/30 px-4 py-2 text-sm font-semibold text-foreground hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
                    >
                      {n} Letters
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Quick Links */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                  Quick Links
                </h3>
                <nav className="space-y-1">
                  {[
                    { href: '/wordle-unlimited', label: 'Play Wordle Unlimited', icon: Grid3X3 },
                    { href: '/wordle-hint', label: 'Wordle Archive', icon: BookOpen },
                    { href: '/wordle-solver', label: 'Wordle Solver', icon: Target },
                    { href: '/strands-hint-today', label: "Today's Strands", icon: Grid3X3 },
                    { href: '/connections-hint-today', label: "Today's Connections", icon: Grid3X3 },
                  ].map(({ href, label, icon: Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  ))}
                </nav>
              </div>

              {/* Recent Puzzles */}
              {recentPuzzles.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-5">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                    Recent Answers
                  </h3>
                  <div className="space-y-1">
                    {recentPuzzles.slice(0, 6).map((p) => (
                      <WordlePuzzleCardCompact key={p.printDate} puzzle={p} />
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-border">
                    <Link
                      href="/wordle-hint"
                      className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-800"
                    >
                      View full archive
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* About Wordle */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                  About NYT Wordle
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Wordle is the daily 5-letter word game by The New York Times. You have 6 guesses to find the hidden word. Color-coded feedback guides each guess.
                </p>
                <Link
                  href="/wordle-solver"
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-800 flex items-center gap-1"
                >
                  Try our Wordle Solver →
                </Link>
              </div>
            </aside>
          </div>
          </>
        )}

        {/* CTA */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Also Try NYT Strands &amp; Connections
          </h2>
          <p className="text-emerald-100 mb-5 max-w-lg mx-auto">
            Explore more daily NYT word puzzles — Strands and Connections — with full hint archives and progressive clue systems.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/strands-hint-today"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              Strands Hints
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/connections-hint-today"
              className="inline-flex items-center gap-2 rounded-xl bg-white/20 px-6 py-3 text-sm font-bold text-white hover:bg-white/30 transition-colors"
            >
              Connections Hints
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
