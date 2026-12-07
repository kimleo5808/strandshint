import WordleSolverTool from "@/components/tools/WordleSolverTool";
import { WORD_LISTS } from "@/data/wordle-words";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import { Brain, Cpu, Lightbulb, Target, Zap } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

// Compute top starting words by letter frequency score at build time
function buildLetterFreq(words: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const word of words) {
    const seen = new Set<string>();
    for (const ch of word) {
      if (!seen.has(ch)) {
        counts[ch] = (counts[ch] ?? 0) + 1;
        seen.add(ch);
      }
    }
  }
  return counts;
}

function scoreWord(word: string, freq: Record<string, number>): number {
  const seen = new Set<string>();
  let score = 0;
  for (const ch of word) {
    if (!seen.has(ch)) {
      score += freq[ch] ?? 0;
      seen.add(ch);
    }
  }
  return score;
}

const FIVE_LETTER_WORDS = WORD_LISTS[5] ?? [];
const LETTER_FREQ = buildLetterFreq(FIVE_LETTER_WORDS);

const TOP_STARTING_WORDS = FIVE_LETTER_WORDS
  .filter((w) => new Set(w).size === 5) // unique letters only for best openers
  .map((w) => ({ word: w, score: scoreWord(w, LETTER_FREQ) }))
  .sort((a, b) => b.score - a.score)
  .slice(0, 20);

const LETTER_FREQ_TABLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  .split("")
  .map((l) => ({ letter: l, count: LETTER_FREQ[l] ?? 0 }))
  .sort((a, b) => b.count - a.count)
  .slice(0, 15);

const COMMON_PATTERNS = [
  { pattern: "_ _ _ GHT", examples: "LIGHT, NIGHT, FIGHT, SIGHT, RIGHT", count: "12+" },
  { pattern: "_ _ _ NG", examples: "BRING, STING, FLING, CLING", count: "15+" },
  { pattern: "_ _ _ NK", examples: "DRINK, THINK, BLANK, FRANK", count: "10+" },
  { pattern: "SH _ _ _", examples: "SHARE, SHARP, SHIFT, SHINE", count: "20+" },
  { pattern: "_ _ _ LL", examples: "SMALL, SPELL, SKILL, STILL", count: "12+" },
  { pattern: "_ _ _ NT", examples: "FRONT, PLANT, POINT, GRANT", count: "18+" },
];

const FAQ_ITEMS = [
  {
    question: "How does the Wordle Solver work?",
    answer:
      "Enter each guess you have made into the Wordle Solver row inputs, then click each tile to match its color: gray (absent), yellow (in word, wrong position), or green (correct position). Click Get Suggestions and the Wordle Solver filters our 5-letter dictionary down to valid matches ranked by letter frequency score.",
  },
  {
    question: "Is it cheating to use a Wordle Solver?",
    answer:
      "Wordle is a solo daily puzzle, so using a Wordle Solver is entirely up to you. Many players rely on a Wordle Solver to protect a long streak on guess 5, escape a tricky rhyming trap, or review after solving to learn the highest-information path they could have played.",
  },
  {
    question: "How does the Wordle Solver rank its next-guess suggestions?",
    answer:
      "Our Wordle Solver scores every surviving 5-letter candidate by unique letter frequency across the word list. Words built from high-frequency letters like E, A, R, O, I, S, and T appear at the top because they test the most probable remaining characters per move.",
  },
  {
    question: "What is the best first word according to the Wordle Solver?",
    answer:
      "Based on letter frequency across our 5-letter dictionary, top Wordle Solver openers include CRANE, SLATE, RAISE, and STARE — each testing five unique high-frequency letters in one turn. Check the Top 20 Starting Words table above for the complete ranked breakdown.",
  },
  {
    question: "How does the Wordle Solver handle duplicate letters with mixed colors?",
    answer:
      "When a guess contains two copies of the same letter and Wordle marks one green or yellow and the other gray, that means the answer contains exactly one copy of that letter. Enter both tiles accurately in the Wordle Solver so it enforces the exact letter count and removes false double-letter matches.",
  },
  {
    question: "Can I use this Wordle Solver for Hard Mode?",
    answer:
      "Yes. Because the Wordle Solver only outputs words that strictly obey every green, yellow, and gray clue you entered, every suggestion from the Wordle Solver is automatically legal in Wordle Hard Mode.",
  },
  {
    question: "Why does the Wordle Solver show fewer than 30 words — or zero words?",
    answer:
      "The Wordle Solver displays up to 30 top suggestions. Seeing only 2 to 5 matches is great news — your clues have nearly pinpointed today's answer. If the Wordle Solver returns zero matches, recheck your tile colors for a misclicked green, yellow, or gray square.",
  },
  {
    question: "Can I use this Wordle Solver for 4-letter or 6-letter Wordle variants?",
    answer:
      "This Wordle Solver is specifically tuned for standard 5-letter Wordle. For 4- to 11-letter word games, try our general Word Finder, or visit Today's Wordle Hints for progressive spoiler-free clues without entering guesses.",
  },
];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    page: "WordleSolver",
    title: "Wordle Solver — Free Next-Guess Finder & Letter Frequency Tool",
    description:
      "Enter your green, yellow, and gray tiles into our free Wordle Solver to filter remaining 5-letter answers and get ranked next-guess recommendations instantly.",
    keywords: [
      "wordle solver", "wordle helper", "wordle cheat", "wordle answer finder",
      "best wordle starting word", "wordle strategy", "wordle letter frequency",
      "wordle next guess", "wordle word finder",
    ],
    locale: locale as Locale,
    path: "/wordle-solver",
    canonicalUrl: "/wordle-solver",
  });
}

export default async function WordleSolverPage({ params }: { params: Params }) {
  await params;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: BASE_URL },
        { name: "Wordle Solver", url: `${BASE_URL}/wordle-solver` },
      ])} />
      <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-emerald-50 via-white to-emerald-50 p-6 sm:p-8 dark:border-emerald-900/40 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-emerald-950/10 mb-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Word Tool</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Wordle Solver
          </h1>
          <p className="mt-2 text-muted-foreground">
            Use this free Wordle Solver to enter your green, yellow, and gray tiles and get frequency-ranked next guesses — built to protect your daily streak.
          </p>
        </div>
      </header>

      {/* Tool */}
      <WordleSolverTool />

      <div className="mt-10 space-y-8">

        {/* How It Works */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
            How the Wordle Solver Works
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Three steps from stuck to solved:
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Target,
                step: "1",
                title: "Enter Your Guesses",
                body: "Type each 5-letter word you already played into the Wordle Solver rows. Each row mirrors one line of your official NYT Wordle board.",
              },
              {
                icon: Zap,
                step: "2",
                title: "Set Tile Colors",
                body: "Click each tile in the Wordle Solver to cycle through gray (absent), yellow (wrong spot), and green (exact spot) until it matches your board.",
              },
              {
                icon: Brain,
                step: "3",
                title: "Review Ranked Suggestions",
                body: "Click Get Suggestions and the Wordle Solver lists every remaining valid word sorted by letter frequency score so your next guess maximizes information.",
              },
            ].map(({ icon: Icon, step, title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10 font-heading text-sm font-bold text-emerald-600 dark:text-emerald-400">{step}</div>
                  <Icon className="h-4 w-4 text-emerald-500" />
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Strategy */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            Optimal Wordle Strategy With the Wordle Solver
          </h2>
          <div className="space-y-4">
            {[
              {
                phase: "Opening (Guess 1-2)",
                color: "border-l-emerald-500",
                icon: "🟢",
                content: "Start with a high-frequency opener recommended by our Wordle Solver (such as CRANE, SLATE, or RAISE) to test five common unique letters. Follow up with a complementary second guess using five fresh letters like DOUBT or CLIMB to map out the alphabet quickly.",
              },
              {
                phase: "Middle Game (Guess 3-4)",
                color: "border-l-yellow-500",
                icon: "🟡",
                content: "By guess 3, you usually have two or three active letters. Plug your board into the Wordle Solver to see the exact candidate pool. Favor words that separate competing patterns — even when an elimination word is not the final answer, it saves guesses later.",
              },
              {
                phase: "Endgame (Guess 5-6)",
                color: "border-l-rose-500",
                icon: "🔴",
                content: "With only one or two rows left, verify every remaining candidate in the Wordle Solver before committing. If three or more rhyming answers survive, use guess 5 to test their differing consonants in one shot so guess 6 becomes a guaranteed win.",
              },
            ].map(({ phase, color, icon, content }) => (
              <div key={phase} className={`rounded-xl border-l-4 ${color} border border-border bg-card p-5`}>
                <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                  {icon} {phase}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{content}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Escaping Traps */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Escaping Rhyming Wordle Traps With a Wordle Solver
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-4">
            Most broken Wordle streaks happen when four letters turn green early — locking you into a rhyming family such as <strong className="text-foreground">_ATCH</strong> (BATCH, CATCH, HATCH, MATCH, PATCH, WATCH), <strong className="text-foreground">_IGHT</strong> (FIGHT, LIGHT, MIGHT, NIGHT, RIGHT, SIGHT, TIGHT), or <strong className="text-foreground">_OUND</strong> (BOUND, FOUND, HOUND, MOUND, POUND, ROUND, SOUND, WOUND). Guessing them one by one turns a skill puzzle into a coin flip.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">Normal Mode: The Burner-Word Pivot</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                First, check the Wordle Solver to list every surviving first letter — for example, B, C, H, M, P, W for _ATCH. Instead of testing one letter per row, play a single elimination word like <strong className="text-foreground">CHUMP</strong> or <strong className="text-foreground">WIMPY</strong> that tests four or five candidate letters simultaneously. That one turn shrinks six guesses down to one certainty.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">Hard Mode: Early Defensive Filtering</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Hard Mode forbids burner words once green tiles lock in. Before locking a dangerous suffix on guess 2, glance at the Wordle Solver patterns table and pick guesses that clear common leading consonants (B, F, L, M, P, S, W) early while you still have freedom to pivot.
              </p>
            </div>
          </div>
        </section>

        {/* Top 20 Starting Words */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            Top 20 Starting Words Ranked by Our Wordle Solver
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Ranked by letter frequency score across our 5-letter word list. All have 5 unique letters for maximum information per guess.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Rank", "Word", "Score", "Unique Letters"].map((h) => (
                    <th key={h} className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TOP_STARTING_WORDS.map(({ word, score }, i) => (
                  <tr key={word} className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                    <td className="py-2.5 pr-4 font-semibold text-muted-foreground">#{i + 1}</td>
                    <td className="py-2.5 pr-4 font-mono font-bold text-emerald-700 dark:text-emerald-400 tracking-widest">{word}</td>
                    <td className="py-2.5 pr-4 text-foreground">{score}</td>
                    <td className="py-2.5 text-muted-foreground">
                      <div className="flex gap-1">
                        {word.split("").map((ch) => (
                          <span key={ch} className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono font-bold">{ch}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Score = sum of each unique letter&apos;s frequency in the word list. Higher score = more common letters covered.
          </p>
        </section>

        {/* Letter Frequency */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            Letter Frequency Behind the Wordle Solver
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            How often each letter appears across all 5-letter words in our list — based on your word database:
          </p>
          <div className="space-y-1.5">
            {LETTER_FREQ_TABLE.map((l) => (
              <div key={l.letter} className="flex items-center gap-3">
                <span className="w-6 font-mono text-sm font-bold text-foreground">{l.letter}</span>
                <div className="flex-1 h-4 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${(l.count / (LETTER_FREQ_TABLE[0]?.count ?? 1)) * 100}%` }}
                  />
                </div>
                <span className="w-12 text-right text-xs text-muted-foreground">{l.count} words</span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            <strong className="text-foreground">E, A, R, O, I</strong> are the five most common letters — any opening guess that covers 3+ of these gives you maximum information. Rare letters like <strong className="text-foreground">Q, X, Z, J</strong> almost never appear in starting word recommendations because they waste a guess slot.
          </p>
        </section>

        {/* Common Patterns */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            Common 5-Letter Word Patterns
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Recognizing these patterns narrows your search when you have partial information:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Pattern", "Example Words", "Approx. Count"].map((h) => (
                    <th key={h} className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMMON_PATTERNS.map((p, i) => (
                  <tr key={p.pattern} className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                    <td className="py-2.5 pr-4 font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">{p.pattern}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{p.examples}</td>
                    <td className="py-2.5 text-muted-foreground">{p.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            When you have 2-3 green letters, try to recall which common patterns could form. A yellow G, H, or T often points toward -GHT endings, while yellow N or G near the end frequently signals -ING. Pairing pattern awareness with the Wordle Solver lets you spot answers in seconds.
          </p>
        </section>

        {/* Wordle tips */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
            Advanced Tips to Pair With the Wordle Solver
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: Lightbulb,
                color: "text-amber-500",
                bg: "bg-amber-500/10",
                title: "Never Repeat a Gray Letter",
                body: "Gray means that letter is absent (at that count). Reusing it wastes an entire guess slot. Our Wordle Solver enforces gray exclusions automatically, catching mistakes manual players often make on guess 3 or 4.",
              },
              {
                icon: Brain,
                color: "text-purple-500",
                bg: "bg-purple-500/10",
                title: "Yellow Letters Need Repositioning",
                body: "A yellow letter IS in the word, just not in that position. In your next guess, that letter must appear somewhere else — never in the same spot.",
              },
              {
                icon: Target,
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                title: "Consider Double Letters",
                body: "About 15% of Wordle answers contain a doubled letter (SPEED, FLUFF, ABBEY). If you're stuck with 3 greens and can't find the last letter, try doubling one of the letters you've confirmed.",
              },
              {
                icon: Zap,
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                title: "Use Hard Mode Mindfully",
                body: "Hard Mode forces you to use all revealed hints in every guess. While this feels more challenging, it can actually trap you — sometimes a 'wasted' guess that breaks the constraint eliminates more possibilities.",
              },
            ].map(({ icon: Icon, color, bg, title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
                    <Icon className={`h-4 w-4 ${color}`} />
                  </div>
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
            Wordle Solver Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="group rounded-xl border border-border bg-card p-5 shadow-sm">
                <summary className="flex cursor-pointer items-center justify-between font-heading text-sm font-bold text-foreground list-none">
                  {item.question}
                  <span className="ml-2 shrink-0 text-muted-foreground transition-transform group-open:rotate-180">▾</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-3">
            About This Wordle Solver
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              This Wordle Solver runs directly inside your browser against our 5-letter English puzzle dictionary — no login, no server lag, and zero tracking of your daily game. Each time you update a green, yellow, or gray tile, the Wordle Solver recalculates valid candidates and ranks them by unique-letter frequency so you can see both the likeliest answers and the highest-information moves.
            </p>
            <p>
              Looking for gentle spoiler-free clues before using a Wordle Solver? Visit{" "}
              <Link href="/wordle-hint-today" className="text-emerald-600 dark:text-emerald-400 hover:underline">
                Today&apos;s Wordle Hints
              </Link>{" "}
              for progressive letter clues, or explore our{" "}
              <Link href="/word-finder" className="text-emerald-600 dark:text-emerald-400 hover:underline">
                Word Finder
              </Link>{" "}
              for 4- to 11-letter word games.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-600 p-6 sm:p-8 text-center text-white">
          <h2 className="font-heading text-2xl font-bold">Play Word Games</h2>
          <p className="mt-2 text-sm text-emerald-100">
            Now that you have the strategy — put it into practice.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/5-letters" className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-emerald-700 transition-all hover:bg-white/90">
              Play 5-Letter Wordle
            </Link>
            <Link href="/word-finder" className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10">
              Word Finder
            </Link>
            <Link href="/strands-hint-today" className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10">
              Strands Hints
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
