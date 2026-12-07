import { WordleUnlimitedGame } from '@/components/wordle-hints/WordleUnlimitedGame'
import { BASE_URL } from '@/config/site'
import { WORD_LISTS } from '@/data/wordle-words'
import { Locale, LOCALES } from '@/i18n/routing'
import { breadcrumbSchema, faqPageSchema, JsonLd } from '@/lib/jsonld'
import { constructMetadata } from '@/lib/metadata'
import { getAllWordles } from '@/lib/wordle-hints-data'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Grid3X3,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  Shield,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

type Params = Promise<{ locale: string }>

// Refresh from KV every 60s so newly published NYT Wordle puzzles enter the archive pool
export const revalidate = 60

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  return constructMetadata({
    page: 'WordleUnlimited',
    title: 'Wordle Unlimited Free — Play Endless 5-Letter Word Puzzles',
    description:
      'Play Wordle Unlimited Free online with 309+ past NYT words and 500+ practice grids. Switch Normal or Hard Mode, track streaks, and use spoiler-free hints.',
    keywords: [
      'wordle unlimited',
      'wordle unlimited free',
      'unlimited wordle',
      'wordle unlimited play',
      'wordle unlimited unblocked',
      'endless wordle',
      'infinite wordle',
      'play wordle unlimited online',
    ],
    locale: locale as Locale,
    path: '/wordle-unlimited',
    canonicalUrl: '/wordle-unlimited',
  })
}

const FAQ_ITEMS = [
  {
    question: 'Is Wordle Unlimited Free on StrandsHint really free with no daily limit?',
    answer:
      'Yes — Wordle Unlimited Free on StrandsHint is 100% free with zero daily cap, no account, and no download required. Finish a 5-letter round and tap New Random Word immediately to play again.',
  },
  {
    question: 'Can I play Wordle Unlimited unblocked on school or work browsers?',
    answer:
      'Yes. Wordle Unlimited Free runs purely inside standard HTML and JavaScript with no app install, flash plugin, or login wall, making it fast and lightweight on desktop, Chromebook, and mobile browsers.',
  },
  {
    question: 'How does Wordle Unlimited differ from the official daily NYT Wordle?',
    answer:
      'Official NYT Wordle releases one shared 5-letter puzzle per day. Wordle Unlimited Free on StrandsHint is an independent practice hub that lets you replay 309+ past NYT answers plus hundreds of extra practice words back to back.',
  },
  {
    question: 'How does Hard Mode work inside Wordle Unlimited Free?',
    answer:
      'When Hard Mode is toggled on, every revealed green tile must stay locked in its exact column and every yellow letter must appear in your next guess. Switching back to Normal Mode restores freedom to play elimination burner words.',
  },
  {
    question: 'How does Wordle Unlimited handle duplicate letters with mixed colors?',
    answer:
      'Our Wordle Unlimited Free board uses the exact two-pass scoring rule: green matches are counted first, yellow matches only light up for remaining copies of that letter, and any extra copy turns gray.',
  },
  {
    question: 'Are my Wordle Unlimited streaks and win rate saved automatically?',
    answer:
      'Yes. Solved counts, win percentage, active streak, and personal best streak are stored locally in your browser so New Random Word skips words you already cracked.',
  },
  {
    question: 'Can I play longer or shorter words beyond 5-letter Wordle Unlimited?',
    answer:
      'Yes — StrandsHint also hosts dedicated 4-letter through 11-letter unlimited Wordle variants if you want quick 4-letter sprints or tough multi-syllable 9-to-11 letter vocabulary grids.',
  },
  {
    question: 'What if I get stuck on guess 5 in Wordle Unlimited Free?',
    answer:
      'Open our 4-step spoiler-free hint drawer beside the board to check vowel count, double letters, or the opening letter without spoiling the word — or test remaining patterns in our Wordle Solver.',
  },
]

export default async function WordleUnlimitedPage({ params }: { params: Params }) {
  await params
  const nytPuzzles = await getAllWordles()
  const practiceWords = WORD_LISTS[5] ?? []
  const nytCount = nytPuzzles.length

  const uniqueSet = new Set(nytPuzzles.map((p) => p.answer.toUpperCase()))
  for (const w of practiceWords) uniqueSet.add(w.toUpperCase())
  const combinedCount = uniqueSet.size

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'StrandsHint Wordle Unlimited Free',
    url: `${BASE_URL}/wordle-unlimited`,
    description:
      'Play Wordle Unlimited Free online with past NYT archive answers and curated 5-letter practice words, Normal and Hard Mode, streak stats, and spoiler-free hints.',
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
            { name: 'Wordle Unlimited Free', url: `${BASE_URL}/wordle-unlimited` },
          ])}
        />
        <JsonLd data={webAppSchema} />
        <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* FIRST SCREEN: DEDICATED FULL-VIEWPORT PLAYABLE GAME WORKSPACE      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <div className="min-h-[calc(100svh-4.5rem)] flex flex-col justify-center pb-12">
          <header className="mb-5 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 px-5 py-4 sm:px-6 sm:py-5 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-teal-950/10">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                <InfinityIcon className="h-3.5 w-3.5" />
                100% Free Endless Play
              </span>
              <span className="rounded-full border border-emerald-200/80 bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-foreground dark:border-emerald-800/40 dark:bg-zinc-900/60">
                {combinedCount}+ Words
              </span>
              <span className="rounded-full border border-border bg-white/80 px-2.5 py-0.5 text-xs font-medium text-muted-foreground dark:bg-zinc-900/60">
                Normal &amp; Hard Mode
              </span>
            </div>
            <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Wordle Unlimited Free — Endless 5-Letter Word Game
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Play <strong className="text-foreground">Wordle Unlimited Free</strong> right in your
              browser across {nytCount}+ past NYT answers and {combinedCount}+ total words, with
              enforced Hard Mode and spoiler-free hints.
            </p>
          </header>

          {/* Core Playable Game Module (Above the Fold) */}
          <section aria-label="Wordle Unlimited Free Game Board">
            <WordleUnlimitedGame nytPuzzles={nytPuzzles} practiceWords={practiceWords} />
          </section>
        </div>

        {/* ══════════════════════════════════════════════════════════════════ */}
        {/* SECOND SCREEN ONWARD: STRUCTURED SEO GUIDE + ORIGINAL VISUALS      */}
        {/* ══════════════════════════════════════════════════════════════════ */}
        <article className="mx-auto max-w-5xl pt-6 space-y-12">
          {/* ── Section 1: What Is Wordle Unlimited Free ─────────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                What Is Wordle Unlimited Free?
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-muted-foreground max-w-3xl">
              <p>
                <strong className="text-foreground">Wordle Unlimited Free</strong> on StrandsHint is
                an endless 5-letter word-guessing hub built for players who never want to wait 24
                hours for the next board. Every round gives you six tries with crisp green, yellow,
                and gray feedback.
              </p>
              <p>
                Unlike basic clones with thin word lists, our{' '}
                <strong className="text-foreground">Wordle Unlimited</strong> workspace lets you
                switch between {nytCount}+ real historical NYT answers and {combinedCount}+ total
                practice words — all free, instant, and unblocked.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Grid3X3,
                  title: `${combinedCount}+ Curated 5-Letter Words`,
                  body: 'Switch seamlessly between Past NYT Archive puzzles and our full curated practice pool inside Wordle Unlimited.',
                },
                {
                  icon: Shield,
                  title: 'True Enforced Hard Mode',
                  body: 'Toggle Hard Mode on to require reusing every green and yellow clue — or stay in Normal Mode for strategic burner guesses.',
                },
                {
                  icon: Lightbulb,
                  title: '4-Step Spoiler-Free Hints',
                  body: 'Stuck on row 5? Check vowel count, double-letter status, or opening letter without jumping straight to the answer.',
                },
                {
                  icon: Trophy,
                  title: 'Live Win Rate & Streaks',
                  body: 'StrandsHint saves your Wordle Unlimited Free win percentage, solved words, and best streak locally in your browser.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-muted/20 p-4 transition-colors hover:border-emerald-300/70"
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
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
              How to Play Wordle Unlimited Free in 4 Simple Steps
            </h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Whether you are warming up for today&apos;s daily puzzle or chasing a 50-win streak,
              follow these four steps to master <strong className="text-foreground">Wordle Unlimited Free</strong>.
            </p>

            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    step: '1',
                    title: 'Step 1 — Type Any 5-Letter Opener',
                    body: 'Use your physical keyboard or tap the on-screen keys to enter a 5-letter opener like CRANE, SLATE, or RAISE and press Enter.',
                  },
                  {
                    step: '2',
                    title: 'Step 2 — Read Green, Yellow & Gray',
                    body: 'Green locks the right letter in the exact spot. Yellow confirms the letter belongs elsewhere. Gray removes absent letters.',
                  },
                  {
                    step: '3',
                    title: 'Step 3 — Reposition Yellows & Doubles',
                    body: 'Move every yellow tile to a fresh column and keep double letters in mind — about 15% of Wordle Unlimited answers repeat a letter.',
                  },
                  {
                    step: '4',
                    title: 'Step 4 — Share & Launch Next Word',
                    body: 'Solved the board? Copy your emoji grid to share your score, then click New Random Word for continuous Wordle Unlimited play.',
                  },
                ].map(({ step, title, body }) => (
                  <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                    <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 font-heading text-xs font-bold text-white">
                      {step}
                    </div>
                    <h3 className="font-heading text-sm font-bold text-foreground mb-1">{title}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                ))}
              </div>

              <figure className="lg:col-span-5 overflow-hidden rounded-2xl border border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40">
                <img
                  src="/images/wordle-unlimited/wordle-board-guide.webp"
                  alt="Wordle Unlimited Free 6x5 game grid illustrating green exact matches, amber moved letters, and slate gray absent tiles"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  Every row in Wordle Unlimited Free narrows the dictionary through green exact
                  locks, amber misplaced letters, and gray exclusions.
                </figcaption>
              </figure>
            </div>
          </section>

          {/* ── Section 3: Best Starting Words (Illustration 2 + Cards) ──── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-5 w-5 text-emerald-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Best Starting Words for Wordle Unlimited
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Your first two rows decide 80% of your average solve score in{' '}
              <strong className="text-foreground">Wordle Unlimited</strong>. Prioritize five unique
              high-frequency letters over lucky first-turn guesses.
            </p>

            <div className="grid gap-6 lg:grid-cols-12 items-center">
              <figure className="lg:col-span-6 overflow-hidden rounded-2xl border border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40">
                <img
                  src="/images/wordle-unlimited/wordle-opener-strategy.webp"
                  alt="Two-word Wordle Unlimited opening strategy pairing CRANE and DOUBT to test 10 unique high-frequency letters in two guesses"
                  width={1200}
                  height={670}
                  loading="lazy"
                  className="w-full h-auto object-cover"
                />
                <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                  Pairing two non-overlapping openers like CRANE and DOUBT maps 10 top letters in
                  just two turns of Wordle Unlimited.
                </figcaption>
              </figure>

              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-xl border border-border border-l-4 border-l-emerald-500 bg-muted/15 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    Balanced High-Frequency Openers
                  </h3>
                  <h4 className="font-heading text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                    CRANE · SLATE · TRACE · RAISE
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Each tests two vowels plus three powerhouse consonants (R, S, T, L, N, C),
                    splitting the candidate pool cleanly on row one of{' '}
                    <strong className="text-foreground">Wordle Unlimited Free</strong>.
                  </p>
                </div>

                <div className="rounded-xl border border-border border-l-4 border-l-amber-500 bg-muted/15 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    The 10-Letter Two-Word Opening Pair
                  </h3>
                  <h4 className="font-heading text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                    CRANE + DOUBT · SLATE + CHOIR
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    When guess 1 comes back mostly gray in Normal Mode, follow up with five fresh
                    letters. Testing 10 letters early eliminates over 95% of possible answers.
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-4">
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">
                    Vowel-First Openers (ADIEU &amp; AUDIO)
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Great for fast beginners who prefer locating vowels first, though balanced
                    consonant openers usually finish one turn faster in{' '}
                    <strong className="text-foreground">Wordle Unlimited</strong>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ── Section 4: Hard Mode & Rhyming Traps (Illustration 3) ────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Compass className="h-5 w-5 text-emerald-600" />
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Escaping Rhyming Traps &amp; Mastering Hard Mode in Wordle Unlimited
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-3xl">
              Most broken streaks in <strong className="text-foreground">Wordle Unlimited</strong>{' '}
              happen when four green letters lock in early — trapping you inside rhyming families
              like <strong className="text-foreground">_ATCH</strong> or{' '}
              <strong className="text-foreground">_OUND</strong>.
            </p>

            <figure className="mb-6 overflow-hidden rounded-2xl border border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40">
              <img
                src="/images/wordle-unlimited/wordle-hardmode-traps.webp"
                alt="Comparison of Hard Mode rhyming trap lock-in versus Normal Mode burner-word pivot testing four consonants in one guess"
                width={1200}
                height={670}
                loading="lazy"
                className="w-full max-h-[340px] object-cover"
              />
              <figcaption className="border-t border-border/60 bg-card px-4 py-2.5 text-xs text-muted-foreground">
                In Normal Mode, one strategic burner word tests four competing consonants at once —
                avoiding the Hard Mode coin-flip bottleneck.
              </figcaption>
            </figure>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Layers,
                  title: 'Normal Mode "Burner Word" Pivot',
                  sub: 'Crack _ATCH & _OUND in One Move',
                  body: 'Facing BATCH, CATCH, HATCH, MATCH, PATCH, and WATCH? Play one elimination word like CHUMP to test four starters simultaneously in Wordle Unlimited Free.',
                },
                {
                  icon: Shield,
                  title: 'Defensive Play in Hard Mode',
                  sub: 'Clear Consonants Before Locking Greens',
                  body: 'Hard Mode forbids burner guesses once green tiles lock. Test common leading consonants (B, F, H, M, P, W) early before committing to risky endings.',
                },
                {
                  icon: Lightbulb,
                  title: 'Scan for Double Letters Early',
                  sub: 'Catch SPEED, FLUFF & ABBEY',
                  body: 'Stuck with three green tiles and no fresh consonants left? Try doubling a confirmed vowel or consonant — double letters break more streaks than rare letters.',
                },
              ].map(({ icon: Icon, title, sub, body }) => (
                <div key={title} className="rounded-xl border border-border bg-muted/20 p-5">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-emerald-600 shrink-0" />
                    <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                  </div>
                  <h4 className="font-heading text-[11px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300 mb-1.5">
                    {sub}
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Section 5: Comparison Table + Best-Fit Verdict ───────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Wordle Unlimited Free vs. Daily NYT Wordle vs. Wordle Solver
            </h2>
            <p className="text-sm text-muted-foreground mb-5 max-w-3xl">
              Compare how <strong className="text-foreground">Wordle Unlimited Free</strong> on
              StrandsHint fits alongside the official daily game and our interactive solver.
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
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      StrandsHint Wordle Unlimited Free
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      Official NYT Wordle
                    </th>
                    <th className="px-4 py-3 text-left font-heading text-xs uppercase tracking-wider text-foreground">
                      StrandsHint Wordle Solver
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ['Puzzles Per Day', `Unlimited (${combinedCount}+ words)`, '1 daily puzzle', 'Analyzes any board'],
                    ['Word Pool', `${nytCount}+ past NYT + curated list`, 'Curated daily answer', 'Full 5-letter dictionary'],
                    ['Hard Mode Support', 'Toggleable enforced Hard Mode', 'Available in settings', 'All outputs Hard-Mode legal'],
                    ['Spoiler-Free Hints', 'Built-in 4-step hint drawer', 'None', 'Ranked next-guess suggestions'],
                    ['Cost & Login', '100% Free, unblocked, no login', 'Free daily (archive requires sub)', '100% Free, no login'],
                  ].map(([feature, unlim, nyt, solver], i) => (
                    <tr key={feature} className={i % 2 === 1 ? 'bg-muted/15' : ''}>
                      <td className="px-4 py-3 font-semibold text-foreground">{feature}</td>
                      <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-300">
                        {unlim}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{nyt}</td>
                      <td className="px-4 py-3 text-muted-foreground">{solver}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-5 dark:border-emerald-900/30 dark:bg-emerald-950/15">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Who Wordle Unlimited Free Is Best For
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  Choose <strong className="text-foreground">Wordle Unlimited Free</strong> when one
                  daily 5-letter puzzle is not enough, when you want endless Wordle practice in Hard
                  Mode, or when you want to replay past NYT answers with live streak tracking.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/20 p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                  When to Use Today&apos;s Hints or Solver Instead
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                  Looking only for gentle clues on today&apos;s single official NYT Wordle without
                  playing endless rounds? Open our{' '}
                  <Link
                    href="/wordle-hint-today"
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                  >
                    Wordle Hint Today
                  </Link>{' '}
                  page or run your green/yellow tiles through our{' '}
                  <Link
                    href="/wordle-solver"
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                  >
                    Wordle Solver
                  </Link>
                  .
                </p>
              </div>
            </div>
          </section>

          {/* ── Section 6: FAQ Accordion (8 Real Questions) ──────────────── */}
          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Wordle Unlimited Free — Frequently Asked Questions
            </h2>
            <p className="text-sm text-muted-foreground mb-5">
              Fast answers to the most common questions about playing{' '}
              <strong className="text-foreground">Wordle Unlimited Free</strong> on StrandsHint.
            </p>
            <div className="divide-y divide-border">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-4 first:pt-0 last:pb-0">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 list-none">
                    <h3 className="font-heading text-sm sm:text-base font-bold text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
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

          {/* ── Section 7: Explore More Unlimited Word Games & CTA ───────── */}
          <section className="space-y-4">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Explore More Free Unlimited Word Games
            </h2>
            <p className="text-sm text-muted-foreground">
              Done with a <strong className="text-foreground">Wordle Unlimited</strong> streak?
              Switch to our endless Strands and Connections hubs or test longer word-length grids.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  href: '/strands-unlimited',
                  badge: 'Endless 6×8 Grid',
                  title: 'Strands Unlimited NYT',
                  desc: 'Play 390+ archived 6×8 Strands boards with golden Spangrams and interactive swipe controls.',
                },
                {
                  href: '/connections-unlimited',
                  badge: 'Endless 4×4 Grid',
                  title: 'NYT Connections Unlimited',
                  desc: 'Group 16 words into Yellow, Green, Blue, and Purple categories across 348+ free boards.',
                },
                {
                  href: '/wordle-solver',
                  badge: 'Next-Guess Tool',
                  title: 'Interactive Wordle Solver',
                  desc: 'Plug in your green, yellow, and gray tiles to see ranked 5-letter candidates instantly.',
                },
              ].map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-400/60 hover:shadow-md"
                >
                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 mb-2">
                    {card.badge}
                  </span>
                  <h3 className="font-heading text-base font-bold text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-300 flex items-center justify-between">
                    {card.title}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-teal-50/50 p-6 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-teal-950/10">
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Want 4-Letter Sprints or 11-Letter Master Grids?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Browse every past NYT Wordle date or step up from 5-letter{' '}
                  <strong className="text-foreground">Wordle Unlimited Free</strong> to longer word
                  lengths.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/wordle-hint"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Wordle Archive
                </Link>
                <Link
                  href="/6-letters"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors dark:border-emerald-800 dark:bg-zinc-900 dark:text-emerald-300"
                >
                  Try 6-Letter Wordle
                </Link>
              </div>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
