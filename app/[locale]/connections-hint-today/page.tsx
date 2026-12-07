import { ConnectionsHintCard } from '@/components/connections/ConnectionsHintCard'
import { ConnectionsAnswerReveal } from '@/components/connections/ConnectionsAnswerReveal'
import { ConnectionsGrid } from '@/components/connections/ConnectionsGrid'
import { ConnectionsPlayBoard } from '@/components/connections/ConnectionsPlayBoard'
import { ConnectionsPuzzleCardCompact } from '@/components/connections/ConnectionsPuzzleCard'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import {
  getLatestConnections,
  getRecentConnections,
} from '@/lib/connections-data'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { generateStrategies, generateFAQ } from '@/lib/connections-analysis'
import { constructMetadata } from '@/lib/metadata'
import dayjs from 'dayjs'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Grid3X3,
  Lightbulb,
  Target,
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
  const puzzle = await getLatestConnections()
  const shortDate = puzzle ? dayjs(puzzle.printDate).format('MMM D, YYYY') : 'Today'
  const title = puzzle
    ? `Connections Hint Today (${shortDate}, #${puzzle.id}) — All 4 Groups`
    : "Connections Hint Today — NYT Puzzle Hints & Answers"
  const description = puzzle
    ? `Need a Connections hint today? Get spoiler-free progressive clues and answers for NYT Connections #${puzzle.id} (${shortDate}) across Yellow, Green, Blue, and Purple groups.`
    : "Get a spoiler-free Connections hint today for NYT Connections — progressive clues for Yellow, Green, Blue, and Purple groups."

  return constructMetadata({
    page: 'ConnectionsHintToday',
    title,
    description,
    keywords: [
      'connections hint today',
      'connections hint',
      'nyt connections hint',
      'connections hints',
      'connections answer today',
      'nyt connections today',
      'connections puzzle hints',
    ],
    locale: locale as Locale,
    path: '/connections-hint-today',
    canonicalUrl: '/connections-hint-today',
  })
}

// Evergreen questions about the game itself. Puzzle-specific Q&A is generated
// per request and merged in below so the list changes day to day.
const GENERAL_FAQ_ITEMS = [
  {
    question: 'How should I use a Connections hint today without spoiling all four groups?',
    answer:
      'Start at the top of our Connections hint today ladder: reveal only the Yellow category theme first, then check a single anchor word if needed. Keep Green, Blue, and Purple closed until you have locked in the easier groups on the live board.',
  },
  {
    question: 'What is NYT Connections?',
    answer:
      'NYT Connections is a daily word-grouping puzzle by The New York Times. You receive 16 words and must sort them into 4 groups of 4 connected by a shared theme or wordplay rule, ranked Yellow (easiest), Green, Blue, and Purple (hardest).',
  },
  {
    question: 'What time does the new Connections hint today go live?',
    answer:
      'A new NYT Connections puzzle releases every day at midnight Eastern Time (ET). Our Connections hint today page refreshes automatically shortly after midnight with fresh progressive clues and the complete solution.',
  },
  {
    question: 'How many mistakes are allowed in NYT Connections?',
    answer:
      'You are allowed up to 4 mistakes per daily puzzle. If three of your four chosen words belong together, the game displays a "One away..." message — an ideal moment to check one gentle Connections hint today instead of burning your last lives.',
  },
  {
    question: 'Why is the Purple group always the hardest Connections hint today?',
    answer:
      'Around three-quarters of Purple categories rely on wordplay rather than shared meaning — such as fill-in-the-blank phrases, homophones, or hidden words. Saving Purple for last lets elimination narrow down the final four tiles automatically.',
  },
]

export default async function ConnectionsHintTodayPage({ params }: { params: Params }) {
  await params
  const puzzle = await getLatestConnections()
  const recentPuzzles = await getRecentConnections(8)

  const formattedDate = puzzle ? dayjs(puzzle.printDate).format('MMMM D, YYYY') : 'Today'
  const sorted = puzzle
    ? [...puzzle.categories].sort((a, b) => a.difficulty - b.difficulty)
    : []
  const strategies = puzzle ? generateStrategies(puzzle) : []
  const faqItems = puzzle
    ? [...generateFAQ(puzzle), ...GENERAL_FAQ_ITEMS]
    : []

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', url: BASE_URL },
            { name: 'Connections Hint Today', url: `${BASE_URL}/connections-hint-today` },
          ])}
        />
        {puzzle && (
          <JsonLd
            data={faqPageSchema(
              faqItems.map((f) => ({ question: f.question, answer: f.answer }))
            )}
          />
        )}

        {/* ── Header (Light, Spoiler-Free) ─────────────── */}
        <header className="mb-6 rounded-2xl border border-purple-200/70 bg-gradient-to-br from-purple-50 via-white to-violet-50/70 p-6 sm:p-7 dark:border-purple-900/40 dark:from-purple-950/30 dark:via-zinc-900 dark:to-purple-950/10">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
              NYT Connections
            </span>
            {puzzle && (
              <span className="rounded-full border border-purple-200/80 bg-white/80 px-3 py-1 text-xs font-semibold text-foreground dark:border-purple-800/40 dark:bg-zinc-900/60">
                Puzzle #{puzzle.id}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-white/80 px-3 py-1 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
              <Calendar className="h-3.5 w-3.5 text-purple-600" />
              {formattedDate}
            </span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Connections Hint Today — {formattedDate} (Puzzle #{puzzle?.id ?? 'Today'})
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl">
            Play today&apos;s 4×4 board right here or unlock a spoiler-free{' '}
            <strong className="text-foreground">Connections hint today</strong> one step at a time
            across Yellow, Green, Blue, and Purple groups.
          </p>
        </header>

        {!puzzle ? (
          /* No data yet */
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Grid3X3 className="mx-auto h-12 w-12 text-purple-400 mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Puzzle Data Coming Soon</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We&apos;re setting up Connections puzzle data. Check back soon for today&apos;s hints and answers.
            </p>
            <Link
              href="/how-to-play-connections"
              className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-purple-700 transition-colors"
            >
              Learn How to Play Connections
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* ── Above-the-Fold 2-Column Workspace: Playable Board + Progressive Hints ── */}
            <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7">
                <ConnectionsPlayBoard
                  puzzle={puzzle}
                  heading={`Play Today's Connections #${puzzle.id}`}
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
              {/* Main content */}
              <div className="lg:col-span-2 space-y-6">

                {/* Category Reveals */}
                <section>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-600" />
                    Category Answers
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Click each category to reveal its title and the four words that belong to it.
                  </p>
                  <ConnectionsAnswerReveal puzzle={puzzle} />
                </section>

              {/* Solved Grid */}
              <section>
                <h2 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Grid3X3 className="h-5 w-5 text-purple-600" />
                  Solved Grid
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  The complete puzzle solution showing all four categories and their 16 words.
                </p>
                <ConnectionsGrid puzzle={puzzle} />
              </section>

              {/* Strategy Section */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-3">
                  Connections Hint Today: How to Solve Puzzle #{puzzle.id}
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Board-specific advice built from today&apos;s 16 cards — pair these notes with
                  our <strong className="text-foreground">Connections hint today</strong> ladder
                  above to protect your four mistakes:
                </p>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {strategies.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-600 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Step-by-Step Hint Guide & Red Herring Checklist */}
              <section className="rounded-xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-2">
                    How to Use a Connections Hint Today Step by Step
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Because NYT Connections only gives you four mistakes, the smartest way to use a{' '}
                    <strong className="text-foreground">Connections hint today</strong> is to clear
                    one safe quartet at a time before touching ambiguous cards. Follow this quick
                    four-step routine on puzzle #{puzzle.id} ({formattedDate}):
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      title: '1. Lock In Yellow Before Guessing Blue or Purple',
                      body: 'Start with a single Yellow Connections hint today if five words appear to fit the easiest group. Confirming four safe cards immediately removes overlapping decoys from the grid.',
                    },
                    {
                      title: '2. Spot Intentional Red Herrings Early',
                      body: 'Editors routinely plant a fifth card that mimics a Yellow or Green category while secretly belonging to Purple. Hold any card with two plausible meanings until its real home appears.',
                    },
                    {
                      title: '3. Use the "One Away" Signal Wisely',
                      body: 'When the game flashes "One away...", stop guessing randomly. Open one category Connections hint today to identify which of your four selected words is the odd one out.',
                    },
                    {
                      title: '4. Leave Purple for Elimination — Then Check Form',
                      body: 'Once twelve cards are solved, the remaining four form Purple automatically. If you want to crack Purple before submitting, look for wordplay — prefixes, suffixes, homophones, or hidden words.',
                    },
                  ].map((step) => (
                    <div key={step.title} className="rounded-xl border border-border bg-muted/20 p-4">
                      <h3 className="font-heading text-sm font-bold text-purple-700 dark:text-purple-300 mb-1.5">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-purple-200/70 bg-purple-50/60 p-4 text-sm leading-relaxed text-muted-foreground dark:border-purple-900/40 dark:bg-purple-950/20">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">
                    Understanding Today&apos;s Four Color Tiers
                  </h3>
                  <p>
                    Every <strong className="text-foreground">Connections hint today</strong> is
                    color-coded to match the official NYT difficulty ladder:{' '}
                    <strong className="text-foreground">Yellow</strong> groups rely on direct
                    synonyms or everyday categories;{' '}
                    <strong className="text-foreground">Green</strong> stretches definitions or
                    secondary meanings;{' '}
                    <strong className="text-foreground">Blue</strong> leans on specific trivia,
                    pop culture, or subtle domains; and{' '}
                    <strong className="text-foreground">Purple</strong> typically hides clever
                    wordplay. For a deep dive into cracking the trickiest fourth row, read our{' '}
                    <Link
                      href="/connections-purple-group"
                      className="font-semibold text-purple-700 hover:underline dark:text-purple-300"
                    >
                      NYT Connections Purple Group Guide
                    </Link>
                    .
                  </p>
                </div>
              </section>

              {/* Common Red Herrings & Mistake-Saving Habits */}
              <section className="rounded-xl border border-border bg-card p-6 space-y-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-foreground mb-2">
                    Connections Hint Today: Red Herrings &amp; Mistake-Saving Habits
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Even experienced solvers lose streaks to clever traps planted on the 4×4 grid.
                    Before spending your second mistake on puzzle #{puzzle.id}, run through these
                    four checks alongside your <strong className="text-foreground">Connections hint today</strong>:
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    {
                      title: 'Five-Word Overlap Trap',
                      body: 'Whenever five cards appear to match one category, do not guess four at random. Check a single category Connections hint today or solve a clean unrelated quartet first so the fifth decoy moves to its true group.',
                    },
                    {
                      title: 'Row-One Visual Decoys',
                      body: 'NYT editors frequently arrange four tempting words across the top row to spell a joke or fake category. Tap Shuffle once or twice before making your opening move so visual proximity never tricks you.',
                    },
                    {
                      title: 'Multi-Meaning Nouns & Verbs',
                      body: 'Short words like SPRING, PITCH, SCALE, or MINT routinely flip parts of speech between Green and Purple. Ask whether a word acts as a verb, brand, idiom fragment, or prefix before committing.',
                    },
                    {
                      title: 'Using Hints Before Mistake #3',
                      body: 'Opening one gentle Connections hint today when you still have two mistakes left gives you room to deduce the remaining rows yourself instead of being forced into a final-turn gamble.',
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
                  Want to master the rules from scratch? Read our full{' '}
                  <Link
                    href="/how-to-play-connections"
                    className="font-semibold text-purple-700 hover:underline dark:text-purple-300"
                  >
                    How to Play Connections Guide
                  </Link>
                  , or revisit this <strong className="text-foreground">Connections hint today</strong>{' '}
                  page every morning for fresh spoiler-free clues.
                </p>
              </section>

              {/* About Today's Connections Hint Page */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-3">
                  About Today&apos;s Connections Hint &amp; Daily Updates
                </h2>
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p>
                    Our <strong className="text-foreground">Connections hint today</strong> page is
                    built for players who want a clean, spoiler-controlled nudge rather than a wall
                    of pop-up ads or accidental spoilers. Each puzzle updates automatically shortly
                    after midnight Eastern Time so your{' '}
                    <strong className="text-foreground">Connections hint today</strong> is always
                    in sync with the live NYT Games board.
                  </p>
                  <p>
                    Looking for an older board you missed earlier this week? Every past puzzle is
                    preserved in our{' '}
                    <Link
                      href="/connections-hint"
                      className="font-semibold text-purple-700 hover:underline dark:text-purple-300"
                    >
                      NYT Connections Archive
                    </Link>
                    , and if you enjoy daily word puzzles, you can also check our{' '}
                    <Link
                      href="/strands-hint-today"
                      className="font-semibold text-primary hover:underline"
                    >
                      Strands Hint Today
                    </Link>{' '}
                    and{' '}
                    <Link
                      href="/wordle-hint-today"
                      className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      Wordle Hint Today
                    </Link>{' '}
                    pages right here on StrandsHint.
                  </p>
                </div>
              </section>

              {/* Category Breakdown Table */}
              <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    Today&apos;s Category Breakdown
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Color</th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Category Theme</th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Difficulty</th>
                        <th className="px-4 py-3 text-left font-semibold text-foreground">Word Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sorted.map((cat, i) => {
                        const diffLabels = ['Easiest', 'Easy', 'Hard', 'Hardest']
                        const colorDots = ['bg-yellow-400', 'bg-green-500', 'bg-blue-500', 'bg-purple-600']
                        return (
                          <tr key={i} className="border-t border-border hover:bg-muted/30">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span className={`h-3 w-3 rounded-full ${colorDots[cat.difficulty]}`} />
                                <span className="font-medium capitalize">
                                  {['Yellow', 'Green', 'Blue', 'Purple'][cat.difficulty]}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-foreground">{cat.title}</td>
                            <td className="px-4 py-3 text-muted-foreground">{diffLabels[cat.difficulty]}</td>
                            <td className="px-4 py-3 text-muted-foreground">{cat.cards.length} words</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* FAQ */}
              <section className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-xl font-bold text-foreground mb-4">
                  Connections Hint Today — Frequently Asked Questions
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
                    { href: '/connections-unlimited', label: 'Play Connections Unlimited', icon: Grid3X3 },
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
                    {recentPuzzles.slice(0, 6).map((p) => (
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

              {/* About Connections */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                  About NYT Connections
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  NYT Connections is a daily word puzzle where you group 16 words into 4 categories of 4. Categories are color-coded by difficulty.
                </p>
                <Link
                  href="/how-to-play-connections"
                  className="text-xs font-medium text-purple-600 hover:text-purple-800 flex items-center gap-1"
                >
                  Learn how to play →
                </Link>
              </div>
            </aside>
          </div>
          </>
        )}

        {/* CTA Banner */}
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 p-8 text-white text-center">
          <h2 className="font-heading text-2xl font-bold mb-2">
            Also Play NYT Strands
          </h2>
          <p className="text-purple-100 mb-5 max-w-lg mx-auto">
            Try Strands — another daily NYT word puzzle where you find theme words and the Spangram on a 6×8 letter grid.
          </p>
          <Link
            href="/strands-hint-today"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-purple-700 hover:bg-purple-50 transition-colors"
          >
            Get Today&apos;s Strands Hints
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
