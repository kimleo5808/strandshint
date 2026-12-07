import { WordleMonthSection } from '@/components/wordle-hints/WordleMonthSection'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import {
  getAllWordles,
  getWordleAvailableMonths,
  getWordleCount,
  getLatestWordle,
} from '@/lib/wordle-hints-data'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import dayjs from 'dayjs'
import { ArrowRight, BookOpen, Calendar, Lightbulb, Target } from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

type Params = Promise<{ locale: string }>

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  const count = await getWordleCount()

  return constructMetadata({
    page: 'WordleHintArchive',
    title: `NYT Wordle Archive — ${count || 'Past'} Daily Answers & Hints`,
    description: `Browse our complete NYT Wordle archive of ${count || 'hundreds of'} past 5-letter answers, progressive hints, definitions, and word-family breakdowns organized by date.`,
    keywords: [
      'wordle archive',
      'nyt wordle archive',
      'past wordle answers',
      'wordle answers',
      'wordle hint archive',
      'nyt wordle answers',
      'daily wordle archive',
    ],
    locale: locale as Locale,
    path: '/wordle-hint',
    canonicalUrl: '/wordle-hint',
  })
}

const TAG_LINKS = [
  { label: "Today's Wordle", href: '/wordle-hint-today' },
  { label: 'Wordle Solver', href: '/wordle-solver' },
  { label: 'Word Finder', href: '/word-finder' },
  { label: 'Strands Archive', href: '/strands-hint' },
  { label: 'Connections Archive', href: '/connections-hint' },
]

const WORDLE_ARCHIVE_FAQ = [
  {
    question: 'What is included in this NYT Wordle archive?',
    answer:
      'Every date in our Wordle archive stores the official 5-letter solution, puzzle number, five spoiler-free hint tiers, vowel/consonant breakdown, dictionary definition, and sibling trap-word families.',
  },
  {
    question: 'Does NYT Wordle ever reuse past answers from the Wordle archive?',
    answer:
      'Historically, NYT Wordle has avoided repeating past solutions. Checking our Wordle archive before locking in a late guess helps you rule out words that have already been used.',
  },
  {
    question: 'How often does the Wordle archive update?',
    answer:
      'Our Wordle archive adds each new daily puzzle automatically shortly after midnight, grouped chronologically by month so you can locate any date in seconds.',
  },
  {
    question: 'Can I study repeated-letter traps using the Wordle archive?',
    answer:
      'Yes. Clicking any puzzle inside our Wordle archive opens a full letter analysis highlighting double letters, rare consonants, and rhyming word families (like -IGHT or -ATCH) that frequently break streaks.',
  },
  {
    question: 'Is this Wordle archive free to browse without a subscription?',
    answer:
      'Yes. Unlike the official NYT Games archive behind a paywall, our Wordle archive is 100% free to browse with no login required.',
  },
  {
    question: 'Where can I get hints for today’s Wordle instead of past puzzles?',
    answer:
      'Visit /wordle-hint-today for five spoiler-safe hints for today’s puzzle, or open our interactive Wordle Solver to filter candidate words using your green, yellow, and gray tiles.',
  },
]

export default async function WordleHintArchivePage({ params }: { params: Params }) {
  await params
  const allPuzzles = await getAllWordles()
  const months = await getWordleAvailableMonths()
  const totalCount = await getWordleCount()
  const latestPuzzle = await getLatestWordle()

  const puzzlesByMonth = new Map<string, typeof allPuzzles>()
  for (const puzzle of allPuzzles) {
    const month = puzzle.printDate.slice(0, 7)
    if (!puzzlesByMonth.has(month)) {
      puzzlesByMonth.set(month, [])
    }
    puzzlesByMonth.get(month)!.push(puzzle)
  }

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', url: BASE_URL },
            { name: 'NYT Wordle Archive', url: `${BASE_URL}/wordle-hint` },
          ])}
        />
        <JsonLd data={faqPageSchema(WORDLE_ARCHIVE_FAQ)} />

        {/* Header */}
        <div className="mb-8 rounded-2xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/90 via-card to-card p-6 sm:p-8 shadow-sm dark:border-emerald-900/40 dark:from-emerald-950/40 dark:via-card dark:to-card">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              Free Wordle Archive
            </span>
            {totalCount > 0 && (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">
                {totalCount} Past Answers
              </span>
            )}
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-3 sm:text-4xl">
            NYT Wordle Archive — Past Answers &amp; Hints
          </h1>
          <p className="text-muted-foreground text-base max-w-2xl mb-5">
            Browse every past 5-letter puzzle in our free{' '}
            <strong className="text-foreground">Wordle archive</strong> — organized by month with
            progressive clues, letter breakdowns, definitions, and word-family notes.
          </p>
          <div className="flex flex-wrap gap-2">
            {TAG_LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-muted-foreground hover:border-emerald-400 hover:text-emerald-700 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {allPuzzles.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-emerald-400 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Wordle Archive Coming Soon</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We&apos;re updating our Wordle archive. Check back soon, or use our Wordle Solver while you wait.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/wordle-hint-today"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
              >
                Today&apos;s Wordle Hint
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/wordle-solver"
                className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-colors"
              >
                Wordle Solver
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Sidebar: Month Navigation */}
            <aside className="lg:col-span-1">
              <div className="sticky top-20 rounded-xl border border-border bg-card p-5">
                <h2 className="font-heading text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-600" />
                  Browse Wordle Archive
                </h2>
                <nav className="space-y-1 max-h-80 overflow-y-auto">
                  {months.map((ym) => (
                    <a
                      key={ym}
                      href={`#${ym}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <span>{dayjs(ym + '-01').format('MMMM YYYY')}</span>
                      <span className="text-xs text-muted-foreground/60">
                        {puzzlesByMonth.get(ym)?.length || 0}
                      </span>
                    </a>
                  ))}
                </nav>

                <div className="mt-4 pt-4 border-t border-border space-y-2">
                  <Link
                    href="/wordle-hint-today"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                  >
                    <Lightbulb className="h-4 w-4" />
                    Today&apos;s Wordle
                  </Link>
                  <Link
                    href="/wordle-solver"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    <Target className="h-4 w-4" />
                    Wordle Solver
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main: Monthly Sections */}
            <main className="lg:col-span-3 space-y-10">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {totalCount} answer{totalCount !== 1 ? 's' : ''} ·{' '}
                  {months.length} month{months.length !== 1 ? 's' : ''} in the Wordle archive
                </p>
                <Link
                  href="/wordle-hint-today"
                  className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-800"
                >
                  Today&apos;s Hint
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {months.map((ym) => {
                const monthPuzzles = puzzlesByMonth.get(ym) || []
                return (
                  <WordleMonthSection
                    key={ym}
                    yearMonth={ym}
                    puzzles={monthPuzzles}
                    latestId={latestPuzzle?.id}
                    showAnswers={true}
                  />
                )
              })}
            </main>
          </div>
        )}

        {/* About & Guide Section */}
        <section className="mt-14 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
            About Our Free NYT Wordle Archive
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground mb-6">
            <p>
              Our <strong className="text-foreground">Wordle archive</strong> tracks {totalCount}+
              past NYT Wordle answers so you can check whether a candidate word has already been
              used, revisit a puzzle you missed, or study recurring letter patterns. Because NYT
              Wordle rarely repeats prior solutions, scanning the{' '}
              <strong className="text-foreground">Wordle archive</strong> is a practical edge for
              hard-mode streak players.
            </p>
            <p>
              Every entry inside the <strong className="text-foreground">Wordle archive</strong>{' '}
              links to a full detail page featuring five progressive clue tiers, vowel-to-consonant
              splits, dictionary definitions, and rhyming word-family warnings. Reviewing past
              entries in the <strong className="text-foreground">Wordle archive</strong> shows how
              often editors favor double letters, rare consonants like J or V, and tricky endings.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-sm text-muted-foreground">
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Daily 5-Letter Wordle Archive</h3>
              <p>
                Every daily answer is logged chronologically in our Wordle archive shortly after
                midnight, making it easy to verify past words by exact date or puzzle number.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Progressive Clues &amp; Spoilers</h3>
              <p>
                Each Wordle archive entry keeps five clue steps — from vowel count to starting
                letter — ready whenever you want to challenge a friend on an older puzzle.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Letter &amp; Trap Analysis</h3>
              <p>
                Open any puzzle in the Wordle archive to inspect repeated letters, syllable
                structure, and sibling words that turn late guesses into coin flips.
              </p>
            </div>
          </div>
        </section>

        {/* Wordle Archive FAQ */}
        <section className="mt-10">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5 text-center">
            Wordle Archive — Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {WORDLE_ARCHIVE_FAQ.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 font-heading text-sm font-bold text-foreground list-none">
                  <span>{item.question}</span>
                  <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Ready for Today&apos;s Wordle?
          </h2>
          <p className="text-emerald-100 mb-5">
            Finished browsing the Wordle archive? Get five spoiler-free clues for today&apos;s
            puzzle or test candidates in our Wordle Solver.
          </p>
          <Link
            href="/wordle-hint-today"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
          >
            Open Today&apos;s Wordle Hint
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
