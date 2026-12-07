import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { breadcrumbSchema, faqPageSchema, howToSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import {
  AlertTriangle,
  BookOpen,
  Brain,
  CheckCircle2,
  Grid3X3,
  Lightbulb,
  Search,
  Share2,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;

  return constructMetadata({
    page: "HowToPlay",
    title: "How to Play Strands — Complete NYT Strands Rules & Strategy Guide",
    description:
      "Learn how to play Strands step by step: 6×8 letter grid rules, Spangram tactics, earning in-game hints, common mistakes to avoid, and daily winning strategies.",
    keywords: [
      "how to play strands",
      "how to play nyt strands",
      "strands rules",
      "nyt strands guide",
      "strands game rules",
      "strands tips",
      "strands strategy",
      "strands spangram",
    ],
    locale: locale as Locale,
    path: `/how-to-play-strands`,
    canonicalUrl: `/how-to-play-strands`,
  });
}

const KEY_CONCEPTS = [
  {
    color: "Category Words",
    bg: "bg-strands-theme",
    textBg: "bg-strands-theme/15 text-strands-theme",
    label: "Blue Highlight",
    description:
      "Regular board words that fit the daily clue. When you trace a valid category word while learning how to play Strands, its tiles lock in blue. Most puzzles contain 6 to 8 category words.",
  },
  {
    color: "Spangram",
    bg: "bg-strands-spangram",
    textBg: "bg-strands-spangram/15 text-strands-spangram",
    label: "Yellow / Gold Highlight",
    description:
      "One special word or two-word phrase that spans the entire 6×8 grid from one edge to the opposite edge and sums up the exact category. Every puzzle has one Spangram — finding it early makes how to play Strands far smoother.",
  },
  {
    color: "Hint Meter",
    bg: "bg-primary",
    textBg: "bg-primary/10 text-primary",
    label: "3 Non-Theme Words = 1 Hint",
    description:
      "Every three valid 4+ letter English words outside the daily category fill your hint meter. Activating a hint circles all the letters of one unsolved word on the board — and a second hint reveals the exact letter order.",
  },
];

const WALKTHROUGH_STEPS = [
  {
    step: "1. Read the Daily Prompt Twice",
    detail:
      "Before touching a single letter, study the clue at the top of the board. When mastering how to play Strands, notice punctuation: question marks, quotation marks, and short phrases almost always signal wordplay, idioms, or double meanings rather than a plain dictionary category.",
  },
  {
    step: "2. Scan Opposite Edges for the Spangram",
    detail:
      "Because the Spangram must touch either top-and-bottom or left-and-right borders, sweep the perimeter letters for recognizable prefixes, suffixes, or compound words. Spotting the Spangram first divides the 48-letter matrix into smaller pockets.",
  },
  {
    step: "3. Connect Adjacent Tiles in Any Direction",
    detail:
      "Drag across neighboring letters or tap tiles one by one (double-tap the final letter to submit). Paths can bend horizontally, vertically, and diagonally within the same word, though a single word cannot reuse the same cell or cross its own path.",
  },
  {
    step: "4. Trace Easy 4- and 5-Letter Words First",
    detail:
      "Even if you only spot a short category word, lock it in immediately. Every blue word removes tiles from play, and because no letters are wasted in Strands, the remaining unused cells tightly narrow down what fits next.",
  },
  {
    step: "5. Bank Non-Theme Words Whenever You Stall",
    detail:
      "A core part of how to play Strands smartly is treating off-theme words as fuel. Trace quick plural nouns, past-tense verbs, or common 4-letter words in cluttered corners to charge your 3-word hint button without penalty.",
  },
  {
    step: "6. Finish Using Zero-Waste Elimination",
    detail:
      "When only 10 to 14 white tiles remain, read those leftover clusters directly. Every letter on the board belongs to exactly one answer, so the final one or two words often reveal themselves by pure elimination.",
  },
];

const STRATEGIES = [
  {
    icon: Search,
    title: "Spot Common Suffixes & Prefixes",
    description:
      "Look for -ING, -TION, -ER, -ED, -LY, or UN- clusters on the grid. Spotting a suffix instantly reveals how a winding word terminates, which is one of the fastest shortcuts when learning how to play Strands.",
  },
  {
    icon: Target,
    title: "Hunt Rare Letters First (Q, X, Z, J, K, V)",
    description:
      "Uncommon consonants only fit a tiny pool of English words. Pairing a rare letter with its surrounding neighbors often uncovers an entire category word — or even the Spangram — in seconds.",
  },
  {
    icon: Brain,
    title: "Brainstorm Broad Word Families",
    description:
      "Once you suspect a category — say kitchen tools or classic board games — list 8 to 10 candidates mentally and scan for their opening two letters rather than wandering aimlessly through the 6×8 grid.",
  },
  {
    icon: Lightbulb,
    title: "Follow Bending & Zigzag Paths",
    description:
      "Unlike straight-line newspaper word searches, Strands words frequently make 90-degree turns or loop around corners. Always check all eight surrounding neighbors at every step.",
  },
  {
    icon: Zap,
    title: "Use Double-Hint Clarity Sparingly",
    description:
      "If one hint circles a jumble of letters you still cannot unscramble, earning three more non-theme words lets you press Hint a second time to display the exact connected path.",
  },
  {
    icon: CheckCircle2,
    title: "Practice on Past Archive Boards",
    description:
      "The fastest way to master how to play Strands is seeing dozens of real NYT themes in action. Replaying past puzzles in our free archive trains your eye for recurring constructor tricks.",
  },
];

const COMMON_MISTAKES = [
  {
    mistake: "Looking Only in Straight Lines",
    fix: "Strands paths bend freely across diagonals and right angles. Trace curves around corners instead of scanning strictly horizontally or vertically.",
  },
  {
    mistake: "Taking Playful Clues Literally",
    fix: "If a clue reads like a joke or pun, step back and think laterally. Many daily boards hinge on idioms, homophones, or words that share a hidden second word.",
  },
  {
    mistake: "Ignoring Short 4-Letter Plurals for Hints",
    fix: "There is no mistake limit in Strands. Submitting valid 4+ letter words like RATE, RATES, or TARE charges your hint meter fast when you need a nudge.",
  },
  {
    mistake: "Forgetting Words Cannot Overlap",
    fix: "Once tiles turn blue or gold, no other answer can borrow them. Stop staring at solved regions and isolate the remaining white pockets.",
  },
  {
    mistake: "Assuming the Spangram Is Always One Word",
    fix: "Spangrams are frequently two-word phrases run together without spaces (such as STICKYFINGERS or UPWARDMOBILITY). Always test compound phrases along opposite edges.",
  },
  {
    mistake: "Giving Up Before Checking Corner Traps",
    fix: "A corner letter has only three neighbors, which drastically limits what letter can precede or follow it. Corner cells are often the easiest starting points when you are stuck.",
  },
];

const HOW_TO_PLAY_FAQ = [
  {
    question: "How do you win when learning how to play Strands?",
    answer:
      "You win a Strands puzzle by finding every category word (highlighted in blue) plus the single Spangram (highlighted in gold). When every one of the 48 letters on the 6×8 board is highlighted, the puzzle is complete.",
  },
  {
    question: "Is there a guess limit or penalty when you play Strands?",
    answer:
      "No. Unlike Wordle (6 guesses) or Connections (4 mistakes), there is no limit on wrong or off-theme words when you play Strands. You can explore as many paths as you need, and finding valid off-theme words actually helps by charging hints.",
  },
  {
    question: "What is the minimum word length in NYT Strands?",
    answer:
      "Every valid word in NYT Strands — whether it is a category word, the Spangram, or an off-theme word for the hint meter — must be at least 4 letters long. Three-letter words are not accepted.",
  },
  {
    question: "Can lines cross each other in NYT Strands?",
    answer:
      "No. A single word path cannot reuse a tile or cross diagonally over its own line, and different answers never share letters. Every letter on the board belongs to exactly one word.",
  },
  {
    question: "What do the emojis mean when sharing Strands results?",
    answer:
      "When you finish a board and share your result, a blue circle (🔵) represents a category word found on your own, a yellow circle (🟡) marks when you discovered the Spangram, and a lightbulb (💡) indicates an in-game hint was used before that word.",
  },
  {
    question: "Where can I practice how to play Strands after finishing today's puzzle?",
    answer:
      "You can replay hundreds of past daily puzzles completely free in our interactive NYT Strands Archive, or check today's spoiler-free progressive hints if you get stuck on the live board.",
  },
];

export default async function HowToPlayPage({ params }: { params: Params }) {
  await params;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 grid-bg">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          {
            name: "How to Play Strands",
            url: `${BASE_URL}/how-to-play-strands`,
          },
        ])}
      />
      <JsonLd
        data={howToSchema(
          "How to Play Strands",
          "Step-by-step rules, Spangram tactics, and winning strategies for how to play NYT Strands every day.",
          WALKTHROUGH_STEPS.map((s) => ({ name: s.step, text: s.detail }))
        )}
      />
      <JsonLd data={faqPageSchema(HOW_TO_PLAY_FAQ)} />

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-sky-50/90 via-card to-card p-6 sm:p-8 shadow-sm dark:border-primary/40 dark:from-slate-900/70 dark:via-card dark:to-card">
        <div className="relative">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">
              Complete Rules &amp; Strategy Guide
            </span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            How to Play Strands — Rules, Spangram &amp; Strategies
          </h1>
          <p className="mt-2 text-muted-foreground leading-relaxed">
            Everything you need to learn <strong className="text-foreground">how to play Strands</strong>{" "}
            from your very first 6×8 grid: official rules, how the Spangram works, earning in-game
            hints, common traps to avoid, and proven daily solving habits.
          </p>
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {/* Basic Rules */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
            <Grid3X3 className="h-5 w-5 text-primary" />
            How to Play Strands: Official Rules Overview
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              NYT Strands is a daily word-search puzzle from The New York Times Games suite. If you
              are learning <strong className="text-foreground">how to play Strands</strong> for the
              first time, the premise is refreshingly simple: each day gives you a{" "}
              <strong className="text-foreground">6×8 grid of 48 letters</strong> paired with a
              short clue at the top of the screen.
            </p>
            <p>
              Your goal when you <strong className="text-foreground">play Strands</strong> is to
              uncover every hidden category word on the board plus one special word called the{" "}
              <strong className="text-foreground">Spangram</strong>. Unlike classic word searches
              packed with random filler letters, every single letter on a Strands board belongs to
              either a category word or the Spangram — zero tiles are left unused.
            </p>
            <p>
              Words must be at least <strong className="text-foreground">4 letters long</strong>,
              and you form them by connecting adjacent letters horizontally, vertically, or
              diagonally. Best of all, there are{" "}
              <strong className="text-foreground">no mistake limits or timers</strong>. You can keep
              testing combinations at your own pace until every tile on the board lights up.
            </p>
          </div>
        </section>

        {/* Key Concepts */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
            <Sparkles className="h-5 w-5 text-primary" />
            3 Core Elements You Must Know to Play Strands
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Mastering <strong className="text-foreground">how to play Strands</strong> comes down to
            understanding how blue words, the gold Spangram, and the hint meter work together:
          </p>
          <div className="mt-5 grid gap-4">
            {KEY_CONCEPTS.map((concept) => (
              <div
                key={concept.color}
                className="rounded-xl border border-border p-4 bg-muted/15"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${concept.bg}`} />
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${concept.textBg}`}
                  >
                    {concept.color} &mdash; {concept.label}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {concept.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Step-by-Step Walkthrough */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground">
            How to Play Strands Step by Step (First-Time Walkthrough)
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Follow these six steps next time you <strong className="text-foreground">play Strands</strong>{" "}
            to build a consistent, frustration-free solving routine:
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {WALKTHROUGH_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-border bg-muted/10 p-4"
              >
                <h3 className="font-heading text-sm font-bold text-primary mb-1.5">
                  {item.step}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How the Grid & Hints Work */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground">
            How the 6×8 Grid, Controls &amp; Hint System Work
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Whether you <strong className="text-foreground">play Strands</strong> on a phone or a
              desktop browser, you have two ways to enter a word: drag continuously across touching
              letters and release, or click/tap each tile sequentially and tap the final letter a
              second time to lock it in. If you mis-tap, drag back onto the previous tile to undo
              one letter.
            </p>
            <p>
              When a submitted word matches the daily category, its letters lock in{" "}
              <span className="font-semibold text-strands-theme">blue</span>. When it matches the
              Spangram, the path locks in{" "}
              <span className="font-semibold text-strands-spangram">gold</span> and spans from one
              edge to the opposite edge. If a valid English word is at least 4 letters long but does
              not belong to the daily category, it still counts toward your{" "}
              <strong className="text-foreground">Hint button</strong> — every 3 off-theme words
              unlock one free hint.
            </p>
            <p>
              Knowing when to spend a hint is an underrated skill in{" "}
              <strong className="text-foreground">how to play Strands</strong>. Pressing Hint once
              draws dashed rings around every letter of one unsolved category word so you still get
              the satisfaction of unscrambling it yourself. Pressing Hint a second time while that
              word is still ringed reveals the exact path order from start to finish.
            </p>
          </div>
        </section>

        {/* Winning Strategies */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground">
            6 Winning Strategies Once You Know How to Play Strands
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            After a few games, these six habits separate quick no-hint solves from getting stuck on
            the final corner:
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {STRATEGIES.map((strategy) => (
              <div
                key={strategy.title}
                className="rounded-xl border border-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <strategy.icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">
                    {strategy.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {strategy.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Common Beginner Mistakes */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            6 Common Mistakes When Learning How to Play Strands
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {COMMON_MISTAKES.map((item) => (
              <div
                key={item.mistake}
                className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4"
              >
                <h3 className="text-sm font-bold text-foreground mb-1">
                  {item.mistake}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.fix}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sharing & Emoji Legend */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
            <Share2 className="h-5 w-5 text-primary" />
            Understanding Your Strands Share Grid
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            When you finish a board, the game generates a compact spoiler-free emoji summary of your
            solve order. Every <strong className="text-foreground">🔵 blue circle</strong> is a
            category word you solved unassisted, the{" "}
            <strong className="text-foreground">🟡 yellow circle</strong> shows exactly when you
            found the Spangram (earlier means you cracked the board quickly!), and each{" "}
            <strong className="text-foreground">💡 lightbulb</strong> records an in-game hint used.
            Aiming for a zero-💡 grid with 🟡 near the first row is the favorite daily challenge
            among players who <strong className="text-foreground">play Strands</strong> regularly.
          </p>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
            How to Play Strands — Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {HOW_TO_PLAY_FAQ.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer items-center justify-between font-heading text-sm font-bold text-foreground list-none">
                  {item.question}
                  <span className="ml-2 shrink-0 text-muted-foreground transition-transform group-open:rotate-180">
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

        {/* Also Try */}
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-heading text-lg font-bold text-foreground mb-4">
            Practice &amp; Explore More Word Puzzles
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              href="/strands-hint"
              className="rounded-lg border border-primary/25 bg-primary/5 p-4 hover:border-primary/50 transition-colors"
            >
              <p className="text-sm font-bold text-primary">Free Strands Archive</p>
              <p className="text-xs text-muted-foreground mt-1">
                Practice 370+ past Strands boards free →
              </p>
            </Link>
            <Link
              href="/connections-hint-today"
              className="rounded-lg border border-purple-200 bg-purple-50 p-4 hover:border-purple-400 transition-colors dark:bg-purple-950/20 dark:border-purple-800/40"
            >
              <p className="text-sm font-bold text-purple-800 dark:text-purple-300">
                NYT Connections Hints
              </p>
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                Today&apos;s hints for all 4 categories →
              </p>
            </Link>
            <Link
              href="/wordle-hint-today"
              className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 hover:border-emerald-400 transition-colors dark:bg-emerald-950/20 dark:border-emerald-800/40"
            >
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                NYT Wordle Hints
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                Progressive clues for today&apos;s word →
              </p>
            </Link>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-primary to-primary/90 p-6 sm:p-8 text-center text-primary-foreground">
          <h2 className="font-heading text-2xl font-bold">
            Ready to Play Strands Now?
          </h2>
          <p className="mt-2 opacity-90 text-sm">
            Put what you learned about how to play Strands into action on today&apos;s interactive
            board or practice in our free playable archive.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/strands-hint-today"
              className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-primary transition-all hover:bg-white/90"
            >
              Today&apos;s Strands Board &amp; Hints
            </Link>
            <Link
              href="/strands-hint"
              className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10"
            >
              Play Free Archive
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
