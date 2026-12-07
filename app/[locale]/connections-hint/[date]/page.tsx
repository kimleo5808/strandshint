import { ConnectionsHintCard } from '@/components/connections/ConnectionsHintCard'
import { ConnectionsAnswerReveal } from '@/components/connections/ConnectionsAnswerReveal'
import { ConnectionsGrid } from '@/components/connections/ConnectionsGrid'
import { ConnectionsPlayBoard } from '@/components/connections/ConnectionsPlayBoard'
import { ConnectionsPuzzleCardCompact } from '@/components/connections/ConnectionsPuzzleCard'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import {
  getAllConnections,
  getConnectionsByDate,
  getLatestConnections,
  getRecentConnections,
} from '@/lib/connections-data'
import {
  CONNECTIONS_INDEX_WINDOW_DAYS,
  isWithinIndexWindow,
} from '@/lib/puzzle-indexing'
import { articleSchema, breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { generateStrategies, generateFAQ } from '@/lib/connections-analysis'
import { constructMetadata } from '@/lib/metadata'
import dayjs from 'dayjs'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Grid3X3,
  Lightbulb,
  Target,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

type Params = Promise<{ locale: string; date: string }>

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateStaticParams() {
  const allPuzzles = await getAllConnections()
  // Prerender only the 60 most recent dates; older archive dates render
  // on-demand via ISR + dynamicParams. Keeps the build-time R2 cache upload
  // bounded instead of growing by one page per day forever.
  return LOCALES.flatMap((locale) =>
    allPuzzles.slice(0, 60).map((puzzle) => ({ locale, date: puzzle.printDate }))
  )
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, date } = await params
  const [puzzle, latest] = await Promise.all([
    getConnectionsByDate(date),
    getLatestConnections(),
  ])

  if (!puzzle) {
    return constructMetadata({
      page: 'ConnectionsHintDate',
      title: `Connections Hints for ${date}`,
      description: `View hints and answers for the NYT Connections puzzle from ${date}.`,
      noIndex: true,
      locale: locale as Locale,
      path: `/connections-hint/${date}`,
      canonicalUrl: `/connections-hint/${date}`,
    })
  }

  const formattedDate = dayjs(date).format('MMMM D, YYYY')
  const shortDate = dayjs(date).format('MMM D, YYYY')
  const shouldIndex = isWithinIndexWindow(
    date,
    latest?.printDate,
    CONNECTIONS_INDEX_WINDOW_DAYS
  )

  return constructMetadata({
    page: 'ConnectionsHintDate',
    title: `Connections #${puzzle.id} (${shortDate}) — Hints & Answers`,
    description: `Hints and answers for NYT Connections Puzzle #${puzzle.id} on ${formattedDate}. Progressive clues for all four categories — Yellow, Green, Blue, and Purple.`,
    keywords: [
      `connections hints ${formattedDate}`,
      `connections ${date} answer`,
      'nyt connections hints',
      `connections puzzle ${puzzle.id}`,
      'connections answer today',
    ],
    noIndex: !shouldIndex,
    locale: locale as Locale,
    path: `/connections-hint/${date}`,
    canonicalUrl: `/connections-hint/${date}`,
  })
}

export default async function ConnectionsHintDatePage({ params }: { params: Params }) {
  const { date } = await params
  const puzzle = await getConnectionsByDate(date)

  if (!puzzle) notFound()

  const formattedDate = dayjs(date).format('MMMM D, YYYY')
  const sorted = [...puzzle.categories].sort((a, b) => a.difficulty - b.difficulty)
  const faqItems = generateFAQ(puzzle)
  const strategies = generateStrategies(puzzle)
  const recentPuzzles = await getRecentConnections(6)

  // Prev/next date navigation
  const allPuzzles = await getAllConnections() // newest first
  const currentIdx = allPuzzles.findIndex((p) => p.printDate === date)
  const prevPuzzle = currentIdx >= 0 ? allPuzzles[currentIdx + 1] : undefined
  const nextPuzzle = currentIdx > 0 ? allPuzzles[currentIdx - 1] : undefined

  const diffColors = ['bg-yellow-400', 'bg-green-500', 'bg-blue-500', 'bg-purple-600']
  const diffLabels = ['Yellow', 'Green', 'Blue', 'Purple']

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', url: BASE_URL },
            { name: 'Connections Hint', url: `${BASE_URL}/connections-hint` },
            {
              name: `Connections ${formattedDate}`,
              url: `${BASE_URL}/connections-hint/${date}`,
            },
          ])}
        />
        <JsonLd
          data={faqPageSchema(
            faqItems.map((f) => ({ question: f.question, answer: f.answer }))
          )}
        />
        <JsonLd
          data={articleSchema({
            title: `NYT Connections Hints — ${formattedDate} (Puzzle #${puzzle.id})`,
            description: `Progressive hints and complete answers for NYT Connections Puzzle #${puzzle.id} from ${formattedDate}.`,
            url: `${BASE_URL}/connections-hint/${date}`,
            datePublished: date,
            dateModified: date,
          })}
        />

        {/* Header (Light, Spoiler-Free) */}
        <header className="mb-6 rounded-2xl border border-purple-200/70 bg-gradient-to-br from-purple-50 via-white to-violet-50/70 p-6 sm:p-7 dark:border-purple-900/40 dark:from-purple-950/30 dark:via-zinc-900 dark:to-purple-950/10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <Link
              href="/connections-hint"
              className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-200/80 transition-colors dark:bg-purple-900/40 dark:text-purple-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Archive
            </Link>
            <span className="rounded-full border border-purple-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-foreground dark:border-purple-800/40 dark:bg-zinc-900/60">
              Puzzle #{puzzle.id}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white/80 px-3 py-1 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
              <Calendar className="h-3.5 w-3.5 text-purple-600" />
              {formattedDate}
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            NYT Connections Hints — {formattedDate}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl">
            Play archive puzzle #{puzzle.id} right here on the 4×4 board, or unlock progressive
            hints for Yellow, Green, Blue, and Purple one step at a time.
          </p>
        </header>

        {/* Above-the-Fold 2-Column Workspace: Playable Board + Progressive Hints */}
        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <ConnectionsPlayBoard
              puzzle={puzzle}
              heading={`Play Connections #${puzzle.id}`}
            />
          </div>
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              Progressive Hints (Spoiler-Free)
            </h2>
            <ConnectionsHintCard puzzle={puzzle} />
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main */}
          <div className="lg:col-span-2 space-y-6">
            {/* Category Answers */}
            <section>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-600" />
                Category Answers
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                Click each category to reveal its words.
              </p>
              <ConnectionsAnswerReveal puzzle={puzzle} />
            </section>

            {/* Solved Grid */}
            <section>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Grid3X3 className="h-5 w-5 text-purple-600" />
                Solved Grid
              </h2>
              <ConnectionsGrid puzzle={puzzle} />
            </section>

            {/* Puzzle Breakdown Table */}
            <section className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="font-heading text-lg font-bold text-foreground">
                  Puzzle #{puzzle.id} Breakdown
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Color</th>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Category</th>
                      <th className="px-4 py-3 text-left font-semibold text-foreground">Words</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((cat, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className={`h-3 w-3 rounded-full ${diffColors[cat.difficulty]}`} />
                            <span className="font-medium">{diffLabels[cat.difficulty]}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-foreground">{cat.title}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {cat.cards.map((c) => c.content).join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Difficulty Analysis */}
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Difficulty Analysis
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-3 w-3 rounded-full bg-yellow-400" />
                    <h3 className="text-sm font-bold text-yellow-900">Yellow — Easiest</h3>
                  </div>
                  <p className="text-sm font-semibold text-yellow-800">{sorted[0].title}</p>
                  <p className="text-xs text-yellow-700 mt-1">
                    {sorted[0].cards.map((c) => c.content).join(' · ')}
                  </p>
                </div>
                <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-3 w-3 rounded-full bg-green-500" />
                    <h3 className="text-sm font-bold text-green-900">Green — Easy</h3>
                  </div>
                  <p className="text-sm font-semibold text-green-800">{sorted[1].title}</p>
                  <p className="text-xs text-green-700 mt-1">
                    {sorted[1].cards.map((c) => c.content).join(' · ')}
                  </p>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-3 w-3 rounded-full bg-blue-500" />
                    <h3 className="text-sm font-bold text-blue-900">Blue — Hard</h3>
                  </div>
                  <p className="text-sm font-semibold text-blue-800">{sorted[2].title}</p>
                  <p className="text-xs text-blue-700 mt-1">
                    {sorted[2].cards.map((c) => c.content).join(' · ')}
                  </p>
                </div>
                <div className="rounded-lg bg-purple-50 border border-purple-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-3 w-3 rounded-full bg-purple-600" />
                    <h3 className="text-sm font-bold text-purple-900">Purple — Hardest</h3>
                  </div>
                  <p className="text-sm font-semibold text-purple-800">{sorted[3].title}</p>
                  <p className="text-xs text-purple-700 mt-1">
                    {sorted[3].cards.map((c) => c.content).join(' · ')}
                  </p>
                </div>
              </div>
            </section>

            {/* Solving Strategies */}
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Solving Strategies for This Puzzle
              </h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {strategies.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-600 shrink-0" />
                    {tip}
                  </li>
                ))}
              </ul>
            </section>

            {/* FAQ */}
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-border">
                {faqItems.map((item, i) => (
                  <details key={i} className="group py-4 first:pt-0 last:pb-0">
                    <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-foreground hover:text-purple-600 list-none">
                      {item.question}
                      <span className="shrink-0 text-muted-foreground group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between gap-4">
              {prevPuzzle ? (
                <Link
                  href={`/connections-hint/${prevPuzzle.printDate}`}
                  className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-purple-400 hover:bg-purple-50 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <div>
                    <p className="text-xs text-muted-foreground">Previous</p>
                    <p>{dayjs(prevPuzzle.printDate).format('MMM D, YYYY')}</p>
                  </div>
                </Link>
              ) : (
                <div />
              )}
              {nextPuzzle ? (
                <Link
                  href={`/connections-hint/${nextPuzzle.printDate}`}
                  className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-purple-400 hover:bg-purple-50 transition-colors"
                >
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Next</p>
                    <p>{dayjs(nextPuzzle.printDate).format('MMM D, YYYY')}</p>
                  </div>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <div />
              )}
            </div>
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
                  { href: '/connections-hint-today', label: "Today's Hints", icon: Lightbulb },
                  { href: '/connections-hint', label: 'Full Archive', icon: BookOpen },
                  { href: '/how-to-play-connections', label: 'How to Play', icon: Target },
                  { href: '/strands-hint-today', label: "Today's Strands", icon: Grid3X3 },
                ].map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-purple-50 hover:text-purple-700"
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
                  Recent Puzzles
                </h3>
                <div className="space-y-1">
                  {recentPuzzles.map((p) => (
                    <ConnectionsPuzzleCardCompact key={p.printDate} puzzle={p} />
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-border">
                  <Link
                    href="/connections-hint"
                    className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:text-purple-800"
                  >
                    View full archive
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}

            {/* Puzzle Meta */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                Puzzle Info
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Puzzle #</dt>
                  <dd className="font-semibold">{puzzle.id}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="font-semibold">{dayjs(date).format('MMM D, YYYY')}</dd>
                </div>
                {puzzle.editor && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Editor</dt>
                    <dd className="font-semibold">{puzzle.editor}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Categories</dt>
                  <dd className="font-semibold">4</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Total Words</dt>
                  <dd className="font-semibold">16</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        {/* CTA */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Browse More Connections Puzzles
          </h2>
          <p className="text-purple-100 mb-5">
            Explore our full archive of past Connections puzzles with hints and complete answers.
          </p>
          <Link
            href="/connections-hint"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            View Full Archive
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
