import { ConnectionsUnlimitedGame } from '@/components/connections/ConnectionsUnlimitedGame'
import { BASE_URL } from '@/config/site'
import { Locale, LOCALES } from '@/i18n/routing'
import { getAllConnections } from '@/lib/connections-data'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Grid3X3,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

type Params = Promise<{ locale: string }>

// Refresh from KV every 60s so newly published boards enter the unlimited pool automatically
export const revalidate = 60

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  return constructMetadata({
    page: 'ConnectionsUnlimited',
    title: 'NYT Connections Unlimited — Play Free Endless Word Puzzles',
    description:
      'Play NYT Connections Unlimited free online with 348+ archived 4×4 boards. Switch between Classic 4-mistake mode and unlimited guesses, with built-in spoiler-free hints.',
    keywords: [
      'connections unlimited',
      'nyt connections unlimited',
      'unlimited connections',
      'connections nyt unlimited',
      'connection unlimited',
      'play connections unlimited free',
      'past connections nyt',
      'connections archive game',
    ],
    locale: locale as Locale,
    path: '/connections-unlimited',
    canonicalUrl: '/connections-unlimited',
  })
}

const COLOR_TIERS = [
  {
    name: 'Yellow — Straightforward Categories & Synonyms',
    badge: 'Easiest · Tier 1',
    border: 'border-l-yellow-400',
    badgeClass: 'bg-yellow-300 text-yellow-950',
    summary:
      'Yellow groups rely on direct everyday synonyms or obvious thematic lists such as tools, fruits, or simple actions.',
    cueTitle: 'Quick Recognition Cue',
    cue: 'Look for four concrete nouns or verbs that share a textbook definition before touching trickier cards in NYT Connections Unlimited.',
  },
  {
    name: 'Green — Secondary Meanings & Subtle Links',
    badge: 'Moderate · Tier 2',
    border: 'border-l-emerald-500',
    badgeClass: 'bg-emerald-400 text-emerald-950',
    summary:
      'Green widens the lens by pairing secondary definitions, idioms, or familiar categories that still share real-world meaning.',
    cueTitle: 'Quick Recognition Cue',
    cue: 'When a common word feels slightly out of place, check its second dictionary sense or verb form across the Connections Unlimited grid.',
  },
  {
    name: 'Blue — Trivia, Pop Culture & Niche Domains',
    badge: 'Tricky · Tier 3',
    border: 'border-l-sky-500',
    badgeClass: 'bg-sky-400 text-sky-950',
    summary:
      'Blue draws on specific domains — sports slang, classic movies, geography, brands, or specialized trivia knowledge.',
    cueTitle: 'Quick Recognition Cue',
    cue: 'Scan for proper nouns, capitalized concepts, or unusual vocabulary that clusters around a single real-world topic.',
  },
  {
    name: 'Purple — Wordplay, Blanks & Hidden Words',
    badge: 'Hardest · Tier 4',
    border: 'border-l-purple-500',
    badgeClass: 'bg-purple-400 text-purple-950',
    summary:
      'Purple rarely connects by meaning. Expect fill-in-the-blank phrases, homophones, hidden prefixes, or words missing a letter.',
    cueTitle: 'Quick Recognition Cue',
    cue: 'Say the remaining four cards aloud or test a shared prefix/suffix — NYT Connections Unlimited Relaxed Mode is ideal for drilling Purple wordplay.',
  },
]

const FAQ_ITEMS = [
  {
    question: 'Is NYT Connections Unlimited on StrandsHint completely free to play?',
    answer:
      'Yes — NYT Connections Unlimited on StrandsHint is 100% free with no account, subscription, or download required. Open the page on desktop or mobile and play as many 4×4 boards as you want in one sitting.',
  },
  {
    question: 'How many puzzles are included in Connections Unlimited?',
    answer:
      'Our NYT Connections Unlimited library currently includes 348+ archived 4×4 boards updated automatically as new daily puzzles are published. Tap Random Unsolved at any time to jump straight into a board you have not cleared yet.',
  },
  {
    question: 'What is the difference between Classic Mode and Relaxed Mode?',
    answer:
      'Classic Mode enforces the official 4-mistake limit so every guess carries real stakes. Relaxed Mode unlocks unlimited guesses on any NYT Connections Unlimited board while still counting wrong tries, making it ideal for practicing tricky Purple groups.',
  },
  {
    question: 'What happens if I get stuck on a Connections Unlimited board?',
    answer:
      'Unlike standalone clones that leave you stranded without an answer key, StrandsHint Connections Unlimited includes a built-in 4-step spoiler-free hint drawer right beside the board. Unlock a single Yellow anchor word first, or reveal the full solution whenever you choose.',
  },
  {
    question: 'How is NYT Connections Unlimited related to official NYT Connections?',
    answer:
      'NYT Connections Unlimited on StrandsHint is an independent fan-built practice hub and is not affiliated with The New York Times. Official NYT Connections gives everyone one new daily puzzle, while our Connections Unlimited hub lets you replay past boards endlessly.',
  },
  {
    question: 'Are my Connections Unlimited streaks and solved boards saved?',
    answer:
      'Yes. Your cleared puzzle list, active win streak, and personal best streak are stored locally in your browser automatically. Returning on the same browser lets Random Unsolved skip boards you already finished.',
  },
  {
    question: 'Can I play NYT Connections Unlimited smoothly on my phone?',
    answer:
      'Yes — our NYT Connections Unlimited 4×4 grid is built for touch screens with large tap targets, responsive typography, and one-hand Shuffle, Submit, and Share Result buttons across iOS and Android browsers.',
  },
  {
    question: 'How can NYT Connections Unlimited help me improve at the Purple group?',
    answer:
      'Switching to Relaxed Mode inside NYT Connections Unlimited lets you study dozens of past Purple categories back to back without losing a daily streak. After 15 to 20 boards, recurring fill-in-the-blank and homophone patterns become much easier to spot.',
  },
]

export default async function ConnectionsUnlimitedPage({ params }: { params: Params }) {
  await params
  const allPuzzles = await getAllConnections()
  const totalCount = allPuzzles.length

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'StrandsHint Connections Unlimited',
    url: `${BASE_URL}/connections-unlimited`,
    description:
      'Play Connections Unlimited free online with 348+ archived 4×4 word-grouping boards, Classic and Relaxed modes, streak tracking, and spoiler-free hints.',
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
            { name: 'Connections Unlimited', url: `${BASE_URL}/connections-unlimited` },
          ])}
        />
        <JsonLd data={webAppSchema} />
        <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* FIRST SCREEN: DEDICATED FULL-VIEWPORT PLAYABLE GAME WORKSPACE      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div className="min-h-[calc(100svh-4.5rem)] flex flex-col justify-center pb-12">
          <header className="mb-5 rounded-2xl border border-purple-200/70 bg-gradient-to-br from-purple-50 via-white to-violet-50/70 px-5 py-4 sm:px-6 sm:py-5 dark:border-purple-900/40 dark:from-purple-950/30 dark:via-zinc-900 dark:to-purple-950/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                    <InfinityIcon className="h-3.5 w-3.5" />
                    Free Endless Play
                  </span>
                  <span className="rounded-full border border-purple-200/80 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-foreground dark:border-purple-800/40 dark:bg-zinc-900/60">
                    {totalCount}+ Boards
                  </span>
                  <span className="rounded-full border border-border bg-white/80 px-2.5 py-0.5 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
                    No Login Required
                  </span>
                </div>
                <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  NYT Connections Unlimited — Free Endless 4×4 Word Game
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Play <strong className="text-foreground">NYT Connections Unlimited</strong> online
                  with {totalCount}+ archived grids, Classic 4-mistake or Relaxed unlimited-guess
                  modes, and spoiler-free hints on demand.
                </p>
              </div>
            </div>
          </header>

          {/* Core Playable Game Module (Above the Fold) */}
          <section aria-label="NYT Connections Unlimited Game Board">
            <ConnectionsUnlimitedGame puzzles={allPuzzles} />
          </section>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECOND SCREEN ONWARD: STRUCTURED SEO GUIDE + ORIGINAL VISUALS      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <article className="mx-auto max-w-5xl pt-6 space-y-12">
          {/* ── Section 1: What Is Connections Unlimited ─────────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-purple-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                What Is NYT Connections Unlimited?
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-muted-foreground max-w-3xl">
              <p>
                <strong className="text-foreground">NYT Connections Unlimited</strong> on
                StrandsHint is a free, browser-based endless version of the classic 4×4
                word-grouping challenge. Instead of stopping after one daily board, you can jump
                straight into {totalCount}+ curated grids back to back.
              </p>
              <p>
                Every <strong className="text-foreground">Connections Unlimited</strong> round
                presents 16 tiles hiding four groups of four linked by meaning, trivia, or wordplay.
                You choose whether to test your streak under official rules or slow down in Relaxed
                practice mode.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: InfinityIcon,
                  title: 'Classic vs. Relaxed Play',
                  body: 'Toggle between authentic 4-mistake tension and unlimited guesses whenever you want to train without pressure.',
                },
                {
                  icon: Grid3X3,
                  title: `${totalCount}+ Archived Boards`,
                  body: 'Tap Random Unsolved to pull fresh past boards instantly — no waiting until midnight for your next puzzle.',
                },
                {
                  icon: Lightbulb,
                  title: 'Built-In Spoiler-Free Hints',
                  body: 'Stuck on the last two rows? Unlock one Yellow anchor tile at a time instead of losing without an answer key.',
                },
                {
                  icon: Trophy,
                  title: 'Local Streak Tracking',
                  body: 'StrandsHint saves your cleared Connections Unlimited boards and best streak privately right in your browser.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:border-purple-300/70"
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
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
              How to Play NYT Connections Unlimited in 4 Simple Steps
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              New to unlimited Connections or warming up before today&apos;s official board? Follow
              these four steps to clear your first <strong className="text-foreground">NYT Connections Unlimited</strong>{' '}
              grid cleanly.
            </p>

            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    step: '1',
                    title: 'Step 1 — Scan All 16 Tiles First',
                    body: 'Read every single card before tapping anything. Spotting overlapping pairs early stops you from rushing into planted decoys.',
                  },
                  {
                    step: '2',
                    title: 'Step 2 — Lock In a Safe Quartet',
                    body: 'Select four cards sharing one clear link and tap Submit. Solved rows snap to the top in Yellow, Green, Blue, or Purple.',
                  },
                  {
                    step: '3',
                    title: 'Step 3 — Read "One Away" & Shuffle',
                    body: 'If Connections Unlimited flashes "One away...", three picks belong together. Hit Shuffle to break visual bias before swapping one tile.',
                  },
                  {
                    step: '4',
                    title: 'Step 4 — Launch Your Next Board',
                    body: 'Cleared all four groups? Copy your emoji grid to share your score, then click Next Random Board to keep your streak alive.',
                  },
                ].map(({ step, title, body }) => (
                  <div
                    key={title}
                    className="rounded-xl border border-border bg-muted/20 p-4"
                  >
                    <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-purple-600 font-heading text-xs font-bold text-white">
                      {step}
                    </div>
                    <h3 className="font-heading text-sm font-bold text-foreground mb-1">{title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                ))}
              </div>

              <figure className="lg:col-span-5 overflow-hidden rounded-2xl border border-purple-200/70 bg-purple-50/40 dark:border-purple-900/40">
                <img
                  src="/images/connections-unlimited/board-guide.webp"
                  alt="Connections Unlimited 4x4 game board guide showing a completed Yellow group, four selected tiles, mistake dots, and Shuffle and Submit controls"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  In NYT Connections Unlimited, solved rows stack cleanly at the top while you group
                  the remaining tiles using Shuffle and Submit.
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ── Section 3: 4 Color Tiers (Illustration 2 + Cards) ────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="h-5 w-5 text-purple-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Understanding the 4 Color Tiers in NYT Connections Unlimited
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Every <strong className="text-foreground">NYT Connections Unlimited</strong> puzzle
              ranks its four categories from most direct (Yellow) to trickiest wordplay (Purple).
              Learning each tier&apos;s signature pattern turns guesswork into clean deduction.
            </p>

            <figure className="mb-6 overflow-hidden rounded-2xl border border-purple-200/70 bg-purple-50/40 dark:border-purple-900/40">
              <img
                src="/images/connections-unlimited/color-tiers.webp"
                alt="Connections Unlimited four difficulty tiers ascending from Yellow easiest to Green, Blue, and Purple hardest wordplay"
                width={1200}
                height={670}
                loading="lazy"
                className="w-full max-h-[340px] object-cover"
              />
              <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                The four Connections Unlimited difficulty tiers ascend from direct Yellow synonyms
                to Purple wordplay, blanks, and hidden links.
              </figcaption>
            </figure>

            <div className="grid gap-4 sm:grid-cols-2">
              {COLOR_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-xl border border-border border-l-4 ${tier.border} bg-muted/15 p-5`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tier.badgeClass}`}
                    >
                      {tier.badge}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-foreground mb-1.5">
                    {tier.name}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground mb-3">
                    {tier.summary}
                  </p>
                  <div className="rounded-lg border border-border/70 bg-card px-3.5 py-2.5">
                    <h4 className="font-heading text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300 mb-0.5">
                      {tier.cueTitle}
                    </h4>
                    <p className="text-xs leading-relaxed text-muted-foreground">{tier.cue}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Section 4: Red Herring Traps & Pro Strategies (Illustration 3) */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="h-5 w-5 text-rose-500" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Winning NYT Connections Unlimited Strategies &amp; Red Herring Traps
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              High-streak <strong className="text-foreground">NYT Connections Unlimited</strong>{' '}
              players rarely fail on vocabulary — they fail on planted crossovers. Master these
              proven habits to protect all four mistake bubbles.
            </p>

            {/* Red Herring Spotlight + Diagram */}
            <div className="grid gap-6 lg:grid-cols-12 items-center mb-6">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Spotting the 5-Word Red Herring Trap
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Editors routinely place five cards on a board that all seem to fit one obvious
                  category. Guessing four at random turns a skill puzzle into a 1-in-5 gamble.
                </p>

                <div className="rounded-xl border border-rose-200/70 bg-rose-50/40 p-4 dark:border-rose-900/30 dark:bg-rose-950/15">
                  <h4 className="font-heading text-xs font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400 mb-1">
                    Why Row-One Decoys Fool Most Players
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Initial board layouts often sit four tempting words side by side across the top
                    row. Clicking Shuffle once before your first guess wipes out that visual trap.
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/15">
                  <h4 className="font-heading text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 mb-1">
                    The &ldquo;Park It and Solve Around&rdquo; Rule
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Whenever five words compete for four slots in{' '}
                    <strong className="text-foreground">Connections Unlimited</strong>, leave that
                    group untouched. Solve one clean unrelated quartet first so the fifth decoy
                    slides into its true Purple or Blue home.
                  </p>
                </div>
              </div>

              <figure className="lg:col-span-6 overflow-hidden rounded-2xl border border-purple-200/70 bg-purple-50/40 dark:border-purple-900/40">
                <img
                  src="/images/connections-unlimited/red-herring-tactic.webp"
                  alt="Diagram of the 5-word Red Herring trap showing four valid words entering a Green match group while the fifth decoy redirects into Purple wordplay"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  When five tiles fit one theme, isolate the decoy card — it almost always anchors a
                  harder Blue or Purple category.
                </figcaption>
              </figure>
            </div>

            {/* 3 Additional Pro Tactics */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Compass,
                  title: 'Isolate the Weirdest Word First',
                  body: 'Pick the rarest or most specific tile on the Connections Unlimited board. Because narrow words only fit one real rule, cracking that single tile unlocks three teammates fast.',
                },
                {
                  icon: Target,
                  title: 'Check Parts of Speech & Blanks',
                  body: 'Still stuck with eight tiles left? Group words into nouns, verbs, and adjectives, or test common fill-in-the-blank frames like "___ BALL" or "FIRE ___".',
                },
                {
                  icon: Sparkles,
                  title: 'Train Purple Wordplay in Relaxed Mode',
                  body: 'Switch Connections Unlimited to Relaxed Mode for 10 minutes of rapid-fire reps. Want a deeper breakdown? Read our full Purple Group Guide below.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-purple-600 shrink-0" />
                    <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Section 5: Comparison Table + Best-Fit Verdict ───────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Connections Unlimited vs. Daily NYT Connections vs. Archive
            </h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-3xl">
              Not sure whether to play <strong className="text-foreground">Connections Unlimited</strong>,
              check today&apos;s daily hints, or browse specific dates? Compare how each option on
              StrandsHint works side by side.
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
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-purple-700 dark:text-purple-300">
                      StrandsHint Connections Unlimited
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      Official NYT Connections
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      StrandsHint Connections Archive
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ['Boards Per Day', `Unlimited (${totalCount}+ grids)`, '1 new daily puzzle', 'Browse by date/month'],
                    ['Practice Mode', 'Classic (4 mistakes) + Relaxed (∞)', 'Classic 4 mistakes only', 'Playable per date'],
                    ['Spoiler-Free Hints', 'Built-in 4-step hint drawer', 'None', 'Full progressive hints + table'],
                    ['Random Unsolved Picker', 'One-click Random Unsolved', 'Not available', 'Manual month browsing'],
                    ['Price & Login', '100% Free, no account', 'Free daily (archive requires sub)', '100% Free, no account'],
                  ].map(([feature, unlim, nyt, arch], i) => (
                    <tr key={feature} className={i % 2 === 1 ? 'bg-muted/15' : ''}>
                      <td className="px-4 py-3 font-semibold text-foreground">{feature}</td>
                      <td className="px-4 py-3 font-medium text-purple-700 dark:text-purple-300">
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
                  Who Connections Unlimited Is Best For
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  Choose <strong className="text-foreground">Connections Unlimited</strong> if one
                  daily NYT board is never enough, if you want a stress-free NYT Connections
                  Unlimited gym to practice Purple wordplay, or if you want to binge past boards
                  with automatic streak tracking.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                  When to Use Today&apos;s Hints Instead
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  If you only need a quick spoiler-free nudge or full category breakdown for
                  today&apos;s single official NYT grid, head straight to our{' '}
                  <Link
                    href="/connections-hint-today"
                    className="font-semibold text-purple-700 hover:underline dark:text-purple-300"
                  >
                    Connections Hint Today
                  </Link>{' '}
                  page instead of starting an endless session.
                </p>
              </div>
            </div>
          </section>

          {/* ── Section 6: FAQ Accordion (8 Real Questions) ──────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              NYT Connections Unlimited — Frequently Asked Questions
            </h2>
            <p className="text-sm text-muted-foreground mb-5">
              Quick answers to the most common questions about playing{' '}
              <strong className="text-foreground">NYT Connections Unlimited</strong> on StrandsHint.
            </p>
            <div className="divide-y divide-border">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-4 first:pt-0 last:pb-0">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 list-none">
                    <h3 className="font-heading text-sm sm:text-base font-bold text-foreground group-hover:text-purple-700 dark:group-hover:text-purple-300">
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
              Keep Your Daily Word Streak Going
            </h2>
            <p className="text-sm text-muted-foreground">
              Finished a run on <strong className="text-foreground">Connections Unlimited</strong>?
              Pair your unlimited Connections practice with our daily hint hubs and wordplay guides.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  href: '/connections-hint-today',
                  badge: 'Daily Board',
                  title: "Today's Connections Hints",
                  desc: "Play today's live board with progressive spoiler-free clues and a full category breakdown.",
                },
                {
                  href: '/connections-purple-group',
                  badge: 'Wordplay Guide',
                  title: 'Purple Group Mastery',
                  desc: 'Study the 6 most common Purple wordplay formulas so the hardest fourth row stops breaking streaks.',
                },
                {
                  href: '/strands-unlimited',
                  badge: 'Endless 6×8 Grid',
                  title: 'Strands Unlimited NYT',
                  desc: 'Switch gears to Strands Unlimited — play 390+ archived 6×8 letter grids with interactive Spangram hints.',
                },
              ].map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-purple-400/60 hover:shadow-md"
                >
                  <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 mb-2">
                    {card.badge}
                  </span>
                  <h3 className="font-heading text-base font-bold text-foreground group-hover:text-purple-700 dark:group-hover:text-purple-300 flex items-center justify-between">
                    {card.title}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-200/80 bg-gradient-to-r from-purple-50 via-white to-violet-50 p-6 dark:border-purple-900/40 dark:from-purple-950/30 dark:via-zinc-900 dark:to-purple-950/10">
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Want to Browse Past Connections Boards by Date?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Explore every month of past NYT Connections puzzles or review the complete 4×4
                  rules before your next <strong className="text-foreground">Connections Unlimited</strong>{' '}
                  session.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/connections-hint"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-700 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Connections Archive
                </Link>
                <Link
                  href="/how-to-play-connections"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300 bg-white px-4 py-2.5 text-xs font-bold text-purple-700 hover:bg-purple-50 transition-colors dark:border-purple-800 dark:bg-zinc-900 dark:text-purple-300"
                >
                  How to Play Connections
                </Link>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
