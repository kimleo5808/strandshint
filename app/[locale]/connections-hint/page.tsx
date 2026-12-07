import { ConnectionsMonthSection } from '@/components/connections/ConnectionsMonthSection'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import {
  getAllConnections,
  getConnectionsAvailableMonths,
  getConnectionsCount,
  getLatestConnections,
} from '@/lib/connections-data'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import dayjs from 'dayjs'
import { ArrowRight, BookOpen, Calendar, Grid3X3, Lightbulb } from 'lucide-react'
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
  const count = await getConnectionsCount()

  return constructMetadata({
    page: 'ConnectionsArchive',
    title: `NYT Connections Archive — ${count || 'Past'} Hints & Answers by Date`,
    description: `Browse our free NYT Connections archive covering ${count || 'hundreds of'} past puzzles. View spoiler-free category hints, Purple group patterns, and complete answers by date.`,
    keywords: [
      'connections archive',
      'nyt connections archive',
      'connections hint archive',
      'nyt connections hints',
      'connections answers',
      'connections puzzle archive',
    ],
    locale: locale as Locale,
    path: '/connections-hint',
    canonicalUrl: '/connections-hint',
  })
}

const TAG_LINKS = [
  { label: "Today's Connections", href: '/connections-hint-today' },
  { label: 'Purple Group Guide', href: '/connections-purple-group' },
  { label: 'How to Play', href: '/how-to-play-connections' },
  { label: 'Strands Archive', href: '/strands-hint' },
]

const ARCHIVE_FAQ = [
  {
    question: 'What is included in this NYT Connections archive?',
    answer:
      'Every date in our Connections archive contains the full 16-word board, color-coded difficulty ranking from Yellow to Purple, a spoiler-free progressive hint card, and the complete category answers.',
  },
  {
    question: 'Is this Connections archive free to browse?',
    answer:
      'Yes. You can browse every past puzzle in our Connections archive completely free with no paywall or login, making it easy to review missed days or study tricky Purple categories.',
  },
  {
    question: 'How often does the Connections archive update?',
    answer:
      'Our Connections archive adds the newest puzzle automatically every day shortly after the midnight Eastern Time release, organized chronologically by month.',
  },
  {
    question: 'Can I view hints in the Connections archive without spoiling all four groups?',
    answer:
      'Yes. Opening any puzzle page from the Connections archive lets you reveal one difficulty level at a time — starting with Yellow and saving Blue and Purple until you want them.',
  },
  {
    question: 'How can studying the Connections archive make me a better solver?',
    answer:
      'Scanning past boards in the Connections archive trains you to recognize recurring Purple wordplay archetypes — such as fill-in-the-blank phrases, homophones, and hidden words inside longer words.',
  },
  {
    question: 'Where can I find today’s newest Connections puzzle?',
    answer:
      'Click Today’s Connections at the top of the Connections archive or visit /connections-hint-today for the latest board, progressive clues, and full category breakdown.',
  },
]

export default async function ConnectionsHintArchivePage({ params }: { params: Params }) {
  await params
  const allPuzzles = await getAllConnections()
  const months = await getConnectionsAvailableMonths()
  const totalCount = await getConnectionsCount()
  const latestPuzzle = await getLatestConnections()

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
            { name: 'NYT Connections Archive', url: `${BASE_URL}/connections-hint` },
          ])}
        />
        <JsonLd data={faqPageSchema(ARCHIVE_FAQ)} />

        {/* Header */}
        <div className="mb-8 rounded-2xl border border-purple-200/70 bg-gradient-to-b from-purple-50/90 via-card to-card p-6 sm:p-8 shadow-sm dark:border-purple-900/40 dark:from-purple-950/40 dark:via-card dark:to-card">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="rounded-full bg-purple-600/10 px-3 py-1 text-xs font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              Free Connections Archive
            </span>
            {totalCount > 0 && (
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">
                {totalCount} Past Puzzles
              </span>
            )}
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-3 sm:text-4xl">
            NYT Connections Archive — Past Hints &amp; Answers
          </h1>
          <p className="text-muted-foreground text-base max-w-2xl mb-5">
            Explore every past daily board in our free <strong className="text-foreground">Connections archive</strong> — complete with spoiler-free hints, Yellow-to-Purple category answers, and strategy notes organized by month.
          </p>

          <div className="flex flex-wrap gap-2">
            {TAG_LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-muted-foreground hover:border-purple-400 hover:text-purple-700 transition-colors"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {allPuzzles.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Grid3X3 className="mx-auto h-12 w-12 text-purple-400 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Connections Archive Coming Soon</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We&apos;re updating our Connections archive. Check back soon, or explore our Strands archive in the meantime.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/connections-hint-today"
                className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-purple-700 transition-colors"
              >
                Today&apos;s Hints
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/strands-hint"
                className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-bold text-foreground hover:bg-muted transition-colors"
              >
                Strands Archive
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {/* Sidebar: Month Navigation */}
            <aside className="lg:col-span-1">
              <div className="sticky top-20 rounded-xl border border-border bg-card p-5">
                <h2 className="font-heading text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-600" />
                  Browse Connections Archive
                </h2>
                <nav className="space-y-1 max-h-80 overflow-y-auto">
                  {months.map((ym) => (
                    <a
                      key={ym}
                      href={`#${ym}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-purple-50 hover:text-purple-700"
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
                    href="/connections-hint-today"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
                  >
                    <Lightbulb className="h-4 w-4" />
                    Today&apos;s Connections
                  </Link>
                  <Link
                    href="/connections-purple-group"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    Purple Group Guide
                  </Link>
                  <Link
                    href="/how-to-play-connections"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    How to Play
                  </Link>
                </div>
              </div>
            </aside>

            {/* Main: Monthly Sections */}
            <main className="lg:col-span-3 space-y-10">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {totalCount} puzzle{totalCount !== 1 ? 's' : ''} ·{' '}
                  {months.length} month{months.length !== 1 ? 's' : ''} in the Connections archive
                </p>
                <Link
                  href="/connections-hint-today"
                  className="flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-800"
                >
                  Today&apos;s Puzzle
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {months.map((ym) => {
                const monthPuzzles = puzzlesByMonth.get(ym) || []
                return (
                  <ConnectionsMonthSection
                    key={ym}
                    yearMonth={ym}
                    puzzles={monthPuzzles}
                    latestId={latestPuzzle?.id}
                  />
                )
              })}
            </main>
          </div>
        )}

        {/* About & Guide Section */}
        <section className="mt-14 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
            About Our Free NYT Connections Archive
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground mb-6">
            <p>
              Whether you missed yesterday&apos;s board or want to review how NYT editors craft
              deceptive red herrings, our <strong className="text-foreground">Connections archive</strong>{" "}
              preserves {totalCount}+ daily puzzles in one searchable index. Every date in the{" "}
              <strong className="text-foreground">Connections archive</strong> pairs progressive
              category hints with the complete four-color solution grid.
            </p>
            <p>
              Regular players use this <strong className="text-foreground">Connections archive</strong>{" "}
              as a training library. Reviewing ten or fifteen past entries from the{" "}
              <strong className="text-foreground">Connections archive</strong> quickly exposes the
              editorial habits behind Blue trivia categories and Purple wordplay groups — from
              fill-in-the-blank idioms to hidden words and homophones.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-sm text-muted-foreground">
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Four Categories, 16 Words</h3>
              <p>
                Every board in our Connections archive sorts 16 words into 4 exact quartets. Seeing
                past boards side by side teaches you how editors plant overlapping decoys.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Yellow to Purple Progression</h3>
              <p>
                Each Connections archive page breaks down Yellow, Green, Blue, and Purple groups
                separately so you can study why the hardest fourth category tripped up solvers.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-semibold text-foreground mb-2">Spoiler-Safe Review</h3>
              <p>
                Inside every Connections archive entry, clues stay hidden behind progressive reveal
                cards so you can test yourself before viewing the solved 4×4 grid.
              </p>
            </div>
          </div>
        </section>

        {/* Archive FAQ */}
        <section className="mt-10">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5 text-center">
            Connections Archive — Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {ARCHIVE_FAQ.map((item) => (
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
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Ready for Today&apos;s NYT Connections?
          </h2>
          <p className="text-purple-100 mb-5">
            Done browsing the Connections archive? Jump into today&apos;s fresh puzzle with
            progressive clues — no spoilers unless you want them.
          </p>
          <Link
            href="/connections-hint-today"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            Open Today&apos;s Connections Hints
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
