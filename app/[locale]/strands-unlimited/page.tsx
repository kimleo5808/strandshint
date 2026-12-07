import { StrandsUnlimitedGame } from '@/components/strands/StrandsUnlimitedGame'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import { getAllPuzzles } from '@/lib/strands-data'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Grid3X3,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  MousePointerClick,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

type Params = Promise<{ locale: string }>

// Refresh from KV every 60s so newly published grids join the unlimited pool automatically
export const revalidate = 60

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  return constructMetadata({
    page: 'StrandsUnlimited',
    title: 'Strands Unlimited NYT — Play Free Endless 6×8 Word Grids',
    description:
      'Play Strands Unlimited NYT free online with 390+ archived 6×8 letter grids. Drag or tap to uncover theme words and the golden Spangram with spoiler-free hints.',
    keywords: [
      'strands unlimited',
      'strands unlimited nyt',
      'unlimited strands',
      'strand unlimited',
      'nyt strands unlimited',
      'strands old games',
      'nyt strands archive',
      'play strands unlimited free',
    ],
    locale: locale as Locale,
    path: '/strands-unlimited',
    canonicalUrl: '/strands-unlimited',
  })
}

const FAQ_ITEMS = [
  {
    question: 'Is Strands Unlimited NYT on StrandsHint completely free to play?',
    answer:
      'Yes — Strands Unlimited NYT on StrandsHint is 100% free with no account, subscription, or download required. Open any desktop or mobile browser and play as many 6×8 grids as you want.',
  },
  {
    question: 'How many grids are available in Strands Unlimited?',
    answer:
      'Our Strands Unlimited library currently holds 390+ archived 6×8 boards and expands automatically as each new daily grid launches. Tap Random Unsolved anytime to pull a fresh board you have not finished yet.',
  },
  {
    question: 'How does the 3-word hint meter work in Strands Unlimited NYT?',
    answer:
      'Every valid non-theme English word of 4 or more letters fills one third of the hint bar. Once three bonus words charge the meter, tap Hint inside Strands Unlimited NYT to circle the letters of an undiscovered theme word.',
  },
  {
    question: 'What is a Spangram (or "spanogram") in Strands Unlimited?',
    answer:
      'The Spangram — often searched as "spanogram" or "spanagram" — is the single golden theme answer stretching from one edge of the 6×8 grid to the opposite edge. Finding it names the hidden category and splits the remaining board into smaller zones.',
  },
  {
    question: 'Can letters be reused across two different words on the same grid?',
    answer:
      'No. In Strands Unlimited NYT, every single one of the 48 letters belongs to exactly one blue theme word or the golden Spangram, with zero overlaps and zero leftover tiles when the board is complete.',
  },
  {
    question: 'Does my Strands Unlimited progress sync with the Strands Archive?',
    answer:
      'Yes. StrandsHint stores your solved grids and in-progress boards locally under one shared progress tracker, so any board you finish on Strands Unlimited NYT is automatically marked Solved across our full archive.',
  },
  {
    question: 'Can I play Strands Unlimited NYT on mobile touch screens?',
    answer:
      'Yes — the 6×8 grid supports smooth touch-swipe dragging as well as letter-by-letter tapping. Tapping individual tiles makes winding diagonal paths easy on smaller phones.',
  },
  {
    question: 'Is Strands Unlimited NYT affiliated with The New York Times?',
    answer:
      'No. Strands Unlimited NYT on StrandsHint is an independent fan-built practice hub and is not affiliated with The New York Times. Official NYT Strands releases one daily puzzle, while StrandsHint lets you practice past grids endlessly.',
  },
]

export default async function StrandsUnlimitedPage({ params }: { params: Params }) {
  await params
  const allPuzzles = await getAllPuzzles()
  const totalCount = allPuzzles.length

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'StrandsHint Strands Unlimited NYT',
    url: `${BASE_URL}/strands-unlimited`,
    description:
      'Play Strands Unlimited NYT free online with 390+ archived 6×8 letter grids, drag/swipe/tap controls, 3-word hint meter, and spoiler-free hints.',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  }

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: 'Home', url: BASE_URL },
            { name: 'Strands Unlimited NYT', url: `${BASE_URL}/strands-unlimited` },
          ])}
        />
        <JsonLd data={webAppSchema} />
        <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* FIRST SCREEN: DEDICATED FULL-VIEWPORT PLAYABLE GAME WORKSPACE      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div className="min-h-[calc(100svh-4.5rem)] flex flex-col justify-center pb-12">
          <header className="mb-5 rounded-2xl border border-sky-200/70 bg-gradient-to-br from-sky-50 via-white to-amber-50/50 px-5 py-4 sm:px-6 sm:py-5 dark:border-sky-900/40 dark:from-sky-950/30 dark:via-zinc-900 dark:to-amber-950/10">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                <InfinityIcon className="h-3.5 w-3.5" />
                Free Endless Play
              </span>
              <span className="rounded-full border border-sky-200/80 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-foreground dark:border-sky-800/40 dark:bg-zinc-900/60">
                {totalCount}+ Grids
              </span>
              <span className="rounded-full border border-border bg-white/80 px-2.5 py-0.5 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
                No Login Required
              </span>
            </div>
            <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Strands Unlimited NYT — Free Endless 6×8 Word Search
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Play <strong className="text-foreground">Strands Unlimited NYT</strong> online across{' '}
              {totalCount}+ archived 6×8 grids — drag, swipe, or tap to trace blue theme words and
              the golden Spangram with spoiler-free hints.
            </p>
          </header>

          {/* Core Playable Game Module (Above the Fold) */}
          <section aria-label="Strands Unlimited NYT Game Board">
            <StrandsUnlimitedGame puzzles={allPuzzles} />
          </section>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECOND SCREEN ONWARD: STRUCTURED SEO GUIDE + ORIGINAL VISUALS      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <article className="mx-auto max-w-5xl pt-6 space-y-12">
          {/* ── Section 1: What Is Strands Unlimited NYT ─────────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-sky-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                What Is Strands Unlimited NYT?
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-muted-foreground max-w-3xl">
              <p>
                <strong className="text-foreground">Strands Unlimited NYT</strong> on StrandsHint is
                a free, endless 6×8 themed word-search hub built for players who finish one daily
                board and immediately want more. Every grid packs 48 letters with zero wasted tiles.
              </p>
              <p>
                Instead of waiting until midnight, <strong className="text-foreground">Strands Unlimited</strong>{' '}
                lets you jump across {totalCount}+ archived grids on demand — complete with golden
                Spangram paths, a 3-word hint meter, and synced browser progress.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Grid3X3,
                  title: `${totalCount}+ Archived 6×8 Grids`,
                  body: 'Tap Random Unsolved inside Strands Unlimited to launch a fresh past board anytime — zero paywall or daily cap.',
                },
                {
                  icon: MousePointerClick,
                  title: 'Drag, Swipe, or Tap Controls',
                  body: 'Trace paths with a mouse, swipe on mobile, or tap adjacent circles one by one for crisp diagonal accuracy.',
                },
                {
                  icon: Lightbulb,
                  title: 'Dual Hint System',
                  body: 'Charge the built-in 3-word hint bar with bonus words or open our 4-step spoiler-free drawer beside the grid.',
                },
                {
                  icon: Trophy,
                  title: 'Synced Archive Progress',
                  body: 'Every Strands Unlimited NYT grid you clear stays saved locally and syncs automatically with our full archive.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:border-sky-300/70"
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">{title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Section 2: How to Play (Steps + Illustration 1) ──────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              How to Play Strands Unlimited NYT in 4 Simple Steps
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              New to unlimited Strands or sharpening your speed on past boards? Follow these four
              quick steps to clear every <strong className="text-foreground">Strands Unlimited NYT</strong>{' '}
              grid cleanly.
            </p>

            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    step: '1',
                    title: 'Step 1 — Decode the Theme Clue',
                    body: 'Read the short theme banner above the grid first. Clues range from literal topics to playful puns that name the hidden category.',
                  },
                  {
                    step: '2',
                    title: 'Step 2 — Trace Blue Theme Words',
                    body: 'Connect adjacent letters horizontally, vertically, or diagonally. Valid theme words lock in blue and never share letters.',
                  },
                  {
                    step: '3',
                    title: 'Step 3 — Uncover the Golden Spangram',
                    body: 'Find the special word or two-word phrase crossing opposite sides of the Strands Unlimited board — it lights up in gold.',
                  },
                  {
                    step: '4',
                    title: 'Step 4 — Earn Hints & Next Grid',
                    body: 'Every 3 non-theme words unlock an in-game hint. Once all 48 tiles glow blue and gold, tap Next Random Grid to keep going.',
                  },
                ].map(({ step, title, body }) => (
                  <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                    <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 font-heading text-xs font-bold text-white">
                      {step}
                    </div>
                    <h3 className="font-heading text-sm font-bold text-foreground mb-1">{title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                ))}
              </div>

              <figure className="lg:col-span-5 overflow-hidden rounded-2xl border border-sky-200/70 bg-sky-50/40 dark:border-sky-900/40">
                <img
                  src="/images/strands-unlimited/strands-board-guide.webp"
                  alt="Strands Unlimited NYT 6x8 circular letter grid showing a golden Spangram path crossing edge to edge, a blue theme word, and the 3-word hint bar"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  In Strands Unlimited NYT, blue paths mark theme words while the golden Spangram
                  connects two opposite sides of the 6×8 grid.
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ── Section 3: Mastering the Spangram (Illustration 2 + Cards) ─ */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="h-5 w-5 text-amber-500" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Mastering the Spangram in Strands Unlimited
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Finding the golden Spangram early is the single biggest speed hack in{' '}
              <strong className="text-foreground">Strands Unlimited</strong>. Because no theme word
              can cross it, cracking that one golden path cuts the puzzle in half.
            </p>

            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <figure className="lg:col-span-6 overflow-hidden rounded-2xl border border-sky-200/70 bg-sky-50/40 dark:border-sky-900/40">
                <img
                  src="/images/strands-unlimited/spangram-split-strategy.webp"
                  alt="Spangram board-splitting strategy diagram showing how an edge-to-edge golden path divides a Strands Unlimited grid into Zone A and Zone B"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  Once the golden Spangram crosses opposite walls in Strands Unlimited, remaining
                  theme words are trapped cleanly inside Zone A or Zone B.
                </figcaption>
              </figure>

              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-xl border border-border border-l-4 border-l-amber-400 bg-muted/15 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    Edge-to-Edge Board Splitting
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground mb-2">
                    Every Spangram touches either left-to-right or top-to-bottom edges of the 6×8
                    board, forming a solid gold boundary.
                  </p>
                  <h4 className="font-heading text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                    Horizontal vs. Vertical Paths
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Short 6-to-8 letter Spangrams usually run horizontally; longer 10-to-15 letter
                    phrases frequently wind top to bottom.
                  </p>
                </div>

                <div className="rounded-xl border border-border border-l-4 border-l-sky-500 bg-muted/15 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    One-Word vs. Two-Word Spangrams
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground mb-2">
                    Many <strong className="text-foreground">Strands Unlimited NYT</strong> grids
                    hide a two-word phrase joined without spaces — like ICECREAM or MOVIEGENRES.
                  </p>
                  <h4 className="font-heading text-[11px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-400">
                    Why Finding It First Saves Minutes
                  </h4>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Unlocking the Spangram removes 8–14 central letters and makes every remaining
                    blue word jump off the page.
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    Spangram vs. &ldquo;Spanogram&rdquo; — Same Golden Answer
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Players often type &ldquo;spanogram&rdquo; or &ldquo;spanagram&rdquo; when
                    searching for <strong className="text-foreground">Strands Unlimited</strong>{' '}
                    rules. The official NYT term is Spangram — blending &ldquo;span&rdquo; (across
                    the board) and &ldquo;pangram.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ── Section 4: Pro Strategies (Illustration 3 + Cards) ───────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Compass className="h-5 w-5 text-sky-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Pro Strands Unlimited Strategies From Top Solvers
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Experienced <strong className="text-foreground">Strands Unlimited NYT</strong> solvers
              rely on spatial habits rather than staring at the middle of 48 letters. Apply these
              four tactics on your very next grid.
            </p>

            <figure className="mb-6 overflow-hidden rounded-2xl border border-sky-200/70 bg-sky-50/40 dark:border-sky-900/40">
              <img
                src="/images/strands-unlimited/corner-hint-tactic.webp"
                alt="Strands Unlimited strategy infographic highlighting the four grid corners and three bonus words charging the golden Hint Ready button"
                width={1200}
                height={670}
                loading="lazy"
                className="w-full max-h-[340px] object-cover"
              />
              <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                Start in the four corners where branching paths are limited, and bank 3 quick
                non-theme words whenever you want an earned in-game hint.
              </figcaption>
            </figure>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Target,
                  title: 'Start in the Four Corners First',
                  subTitle: 'Why Corner Letters Have Fewer False Paths',
                  body: 'Each corner tile only touches 3 neighbors instead of 8. Tracing outward from corners eliminates dead ends immediately on any Strands Unlimited board.',
                },
                {
                  icon: Sparkles,
                  title: 'Anchor on Rare Letters & Suffixes',
                  subTitle: 'Spot Q, Z, X, K & Common Endings',
                  body: 'Hunt for rare letters (J, K, Q, V, X, Z) or endings like -ING, -ED, -ER, and -TION. Rare anchors narrow dozens of paths down to one real theme word.',
                },
                {
                  icon: Lightbulb,
                  title: 'Farm 4-Letter Bonus Words Smartly',
                  subTitle: 'Charge the Hint Meter Without Spoilers',
                  body: 'Stuck in Strands Unlimited NYT? Swipe three easy 4-letter plural or past-tense words to charge the Hint button and highlight an unfound theme word.',
                },
                {
                  icon: Layers,
                  title: 'Drill Hard Mode With Long Spangrams',
                  subTitle: 'Filter 12+ Letter Spangram Grids',
                  body: 'Switch the Grid Pool Filter above to Hard (12+) to practice multi-word Spangrams back to back — the fastest way to level up your pattern vision.',
                },
              ].map(({ icon: Icon, title, subTitle, body }) => (
                <div key={title} className="rounded-xl border border-border bg-muted/20 p-5">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-sky-600 shrink-0" />
                    <h3 className="font-heading text-base font-bold text-foreground">{title}</h3>
                  </div>
                  <h4 className="font-heading text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300 mb-1.5">
                    {subTitle}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Section 5: Comparison Table + Best-Fit Verdict ───────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Strands Unlimited NYT vs. Official Daily Strands vs. Archive
            </h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-3xl">
              Compare how <strong className="text-foreground">Strands Unlimited NYT</strong> on
              StrandsHint stacks up against the single daily NYT grid and our full calendar archive.
            </p>

            <h3 className="font-heading text-base font-bold text-foreground mb-3">
              Side-by-Side Feature Comparison
            </h3>
            <div className="overflow-x-auto rounded-xl border border-border mb-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-muted-foreground">
                      Feature
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      StrandsHint Strands Unlimited
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      Official NYT Strands
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      StrandsHint Archive
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ['Grids Per Day', `Unlimited (${totalCount}+ boards)`, '1 new daily puzzle', 'Browse by month & date'],
                    ['Controls', 'Drag, swipe & tap-to-spell', 'Drag & tap', 'Drag, swipe & tap-to-spell'],
                    ['Difficulty Filter', 'All / Unsolved / Hard (12+)', 'None', 'Manual date selection'],
                    ['Spoiler-Free Hints', '3-word meter + 4-step drawer', '3-word meter only', '6-step ladder + coordinates'],
                    ['Price & Account', '100% Free, no login', 'Free daily (archive gated)', '100% Free, no login'],
                  ].map(([feature, unlim, nyt, arch], i) => (
                    <tr key={feature} className={i % 2 === 1 ? 'bg-muted/15' : ''}>
                      <td className="px-4 py-3 font-semibold text-foreground">{feature}</td>
                      <td className="px-4 py-3 font-medium text-sky-700 dark:text-sky-300">
                        {unlim}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{nyt}</td>
                      <td className="px-4 py-3 text-muted-foreground">{arch}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-5 dark:border-emerald-900/30 dark:bg-emerald-950/15">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Who Strands Unlimited Is Best For
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  Play <strong className="text-foreground">Strands Unlimited NYT</strong> when one
                  daily 6×8 grid finishes too fast, when you want to catch up on Strands old games
                  without a subscription, or when you want to drill long Spangrams continuously.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                  When to Check Today&apos;s Hints Instead
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  If you only want a coordinate table or progressive step-by-step hints for
                  today&apos;s live NYT board without starting an endless run, jump straight to our{' '}
                  <Link
                    href="/strands-hint-today"
                    className="font-semibold text-sky-700 hover:underline dark:text-sky-300"
                  >
                    Strands Hint Today
                  </Link>{' '}
                  page.
                </p>
              </div>
            </div>
          </section>

          {/* ── Section 6: FAQ Accordion (8 Real Questions) ──────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Strands Unlimited NYT — Frequently Asked Questions
            </h2>
            <p className="text-sm text-muted-foreground mb-5">
              Straightforward answers about playing{' '}
              <strong className="text-foreground">Strands Unlimited NYT</strong> free on
              StrandsHint.
            </p>
            <div className="divide-y divide-border">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-4 first:pt-0 last:pb-0">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 list-none">
                    <h3 className="font-heading text-sm sm:text-base font-bold text-foreground group-hover:text-sky-700 dark:group-hover:text-sky-300">
                      {item.question}
                    </h3>
                    <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* ── Section 7: Explore Related Hubs & CTA ────────────────────── */}
          <section className="space-y-4">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Keep Exploring Daily NYT Word Puzzles
            </h2>
            <p className="text-sm text-muted-foreground">
              Finished a streak on <strong className="text-foreground">Strands Unlimited</strong>?
              Jump into today&apos;s live hints, browse past months, or try unlimited 4×4
              Connections.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  href: '/strands-hint-today',
                  badge: 'Daily 6×8 Grid',
                  title: "Today's Strands Hints",
                  desc: "Play today's live NYT Strands board alongside our 6-step progressive hint ladder and coordinate guide.",
                },
                {
                  href: '/strands-hint',
                  badge: 'Calendar Archive',
                  title: 'NYT Strands Archive',
                  desc: `Browse all ${totalCount}+ past Strands boards by month with synced Solved badges and theme clues.`,
                },
                {
                  href: '/connections-unlimited',
                  badge: 'Endless 4×4',
                  title: 'NYT Connections Unlimited',
                  desc: 'Switch from word search to word grouping — play 348+ archived 4×4 Connections boards free.',
                },
              ].map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-sky-400/60 hover:shadow-md"
                >
                  <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 mb-2">
                    {card.badge}
                  </span>
                  <h3 className="font-heading text-base font-bold text-foreground group-hover:text-sky-700 dark:group-hover:text-sky-300 flex items-center justify-between">
                    {card.title}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-white to-amber-50/50 p-6 dark:border-sky-900/40 dark:from-sky-950/30 dark:via-zinc-900 dark:to-amber-950/10">
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Want Complete Rules &amp; Historical Strands Stats?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Review every rule of the 6×8 board or explore Spangram trends before your next{' '}
                  <strong className="text-foreground">Strands Unlimited NYT</strong> session.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/how-to-play-strands"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  How to Play Strands
                </Link>
                <Link
                  href="/strands-statistics"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-white px-4 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-50 transition-colors dark:border-sky-800 dark:bg-zinc-900 dark:text-sky-300"
                >
                  Strands Statistics
                </Link>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
