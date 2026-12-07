import AnagramSolverTool from "@/components/tools/AnagramSolverTool";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import { Brain, Lightbulb, Search, Shuffle, Sparkles, Zap } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

const FAMOUS_ANAGRAMS = [
  { word: "LISTEN", anagram: "SILENT", note: "Perfect reversal of meaning" },
  { word: "EARTH", anagram: "HEART", note: "Same letters, different core" },
  { word: "ASTRONOMER", anagram: "MOON STARER", note: "Poetic coincidence" },
  { word: "THE EYES", anagram: "THEY SEE", note: "True in both directions" },
];

const HOW_TO_STEPS = [
  {
    icon: Shuffle,
    step: "1",
    title: "Enter Your Scrambled Letters",
    body: "Type up to 15 available letters into the Anagram Solver input box in any order. Include every letter tile you want the Anagram Solver to evaluate.",
  },
  {
    icon: Search,
    step: "2",
    title: "Run the Anagram Solver",
    body: "Click Solve and the Anagram Solver checks your letter counts against our curated English dictionary to uncover every valid full and partial word.",
  },
  {
    icon: Sparkles,
    step: "3",
    title: "Filter Results by Length",
    body: "The Anagram Solver groups matches into clean word-length tabs from longest to shortest so high-scoring or theme-length answers sit right at the top.",
  },
];

const GAME_USES = [
  {
    icon: "🟨",
    game: "NYT Strands",
    href: "/strands-hint-today",
    desc: "Strands theme words wind through adjacent cells on a 6×8 board. Use the Anagram Solver when you isolate a cluster of unused tiles in a corner and need to spot the hidden theme word without revealing the full solution.",
  },
  {
    icon: "📝",
    game: "Scrabble",
    href: "/word-finder",
    desc: "With 7 tiles on your rack, enter them into the Anagram Solver to inspect every playable word. Check 7-letter Bingos first for the 50-point bonus, then scan 6- and 5-letter plays that hook cleanly onto the board.",
  },
  {
    icon: "✏️",
    game: "Crossword Puzzles",
    href: "/wordle-solver",
    desc: "Cryptic crosswords and newspaper Jumbles rely heavily on anagram indicators. Drop the fodder letters into the Anagram Solver to verify candidates instantly, or pair it with our Word Finder when crossing slots are locked.",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is an anagram, and how does an Anagram Solver help?",
    answer:
      "An anagram is a word or phrase built by rearranging every letter of another word exactly once — like LISTEN and SILENT. An Anagram Solver automates that letter-rearrangement search in milliseconds, surfacing both exact full-length anagrams and shorter sub-anagrams you can play in word games.",
  },
  {
    question: "Does this Anagram Solver find all possible words from my letters?",
    answer:
      "Yes. The Anagram Solver finds every valid word in our dictionary that can be built using a subset or all of your entered letters, from 2-letter words up to your full input length. It respects exact tile counts so no letter is used more times than you entered it.",
  },
  {
    question: "Can I use this Anagram Solver for Scrabble and Words With Friends?",
    answer:
      "Yes. Type all 7 tiles from your rack into the Anagram Solver — or add an 8th board letter you want to build through — to see 7-letter Bingos, 6-letter stems, and compact high-scoring plays. Keep in mind that our curated dictionary focuses on common English words and may differ slightly from tournament TWL/CSW lists.",
  },
  {
    question: "How is an Anagram Solver different from a Word Finder?",
    answer:
      "An Anagram Solver starts from a jumbled pool of letters whose order you do not know and returns every word they can spell. A Word Finder starts from structural rules like fixed letter slots, prefixes, suffixes, and exclusions. Use the Anagram Solver to unscramble tiles and the Word Finder for pattern matching.",
  },
  {
    question: "How many letters can I enter in the Anagram Solver?",
    answer:
      "You can enter up to 15 letters in the Anagram Solver at once. That easily covers standard 7-tile Scrabble racks, 8- to 12-letter NYT Strands Spangrams, and longer cryptic crossword anagram clues without slowing down your browser.",
  },
  {
    question: "Does the Anagram Solver work directly in my browser?",
    answer:
      "Yes. Our Anagram Solver runs 100% locally in your browser with no server delay and no account required. Once the page loads, unscrambling any combination of letters completes almost instantaneously.",
  },
  {
    question: "Why didn't the Anagram Solver return any matches for my letters?",
    answer:
      "If the Anagram Solver finds no results, double-check for missing vowels, extra typo letters, or an imbalanced consonant cluster. Trying one fewer letter or verifying board adjacencies in NYT Strands usually reveals the missing piece right away.",
  },
  {
    question: "Can this Anagram Solver find multi-word anagrams?",
    answer:
      "This Anagram Solver specializes in single-word matches for fast puzzle solving. To crack a two-word anagram (such as a compound NYT Strands Spangram), pull out one strong word from the Anagram Solver results first, then enter your leftover letters to solve the second half.",
  },
];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    page: "AnagramSolver",
    title: "Anagram Solver — Free Word Unscrambler & Letter Rearranger",
    description:
      "Use our free Anagram Solver to unscramble up to 15 letters into every valid English word grouped by length. Fast browser-based Anagram Solver for Scrabble, NYT Strands, Jumble, and crosswords.",
    keywords: [
      "anagram solver", "unscramble words", "word unscrambler",
      "anagram finder", "scrambled letters", "unscramble letters",
      "anagram helper", "word scramble solver",
    ],
    locale: locale as Locale,
    path: "/anagram-solver",
    canonicalUrl: "/anagram-solver",
  });
}

export default async function AnagramSolverPage({ params }: { params: Params }) {
  await params;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: BASE_URL },
        { name: "Anagram Solver", url: `${BASE_URL}/anagram-solver` },
      ])} />
      <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-amber-200/50 bg-gradient-to-br from-amber-50 via-white to-amber-50 p-6 sm:p-8 dark:border-amber-900/40 dark:from-amber-950/30 dark:via-zinc-900 dark:to-amber-950/10 mb-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Shuffle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <span className="text-sm font-medium text-amber-600 dark:text-amber-400">Word Tool</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Anagram Solver
          </h1>
          <p className="mt-2 text-muted-foreground">
            Use this free Anagram Solver to unscramble any set of up to 15 letters into every valid English word — built for Scrabble, NYT Strands, Jumble, and crosswords.
          </p>
        </div>
      </header>

      {/* Tool */}
      <AnagramSolverTool />

      <div className="mt-10 space-y-8">

        {/* What is an Anagram */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            What is an Anagram?
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-5">
            An anagram rearranges the letters of one word to create a completely
            different word. Every letter is used exactly once — no letters added
            or removed. Anagrams have fascinated word lovers for centuries,
            from ancient Greek puzzles to modern word games.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {FAMOUS_ANAGRAMS.map((a) => (
              <div key={a.word} className="rounded-xl border border-amber-200/60 bg-amber-50/50 dark:border-amber-900/30 dark:bg-amber-950/10 p-4">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tracking-widest">{a.word}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tracking-widest">{a.anagram}</span>
                </div>
                <p className="text-xs text-muted-foreground">{a.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How to Solve */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
            How to Use the Anagram Solver
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Three steps to unscramble any set of letters:
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {HOW_TO_STEPS.map(({ icon: Icon, step, title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/10 font-heading text-sm font-bold text-amber-600 dark:text-amber-400">
                    {step}
                  </div>
                  <Icon className="h-4 w-4 text-amber-500" />
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Manual Solving Tips */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            How to Solve Anagrams Manually
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground mb-5">
            Even without a solver, experienced word game players use these
            mental techniques to crack anagrams faster:
          </p>
          <div className="space-y-4">
            {[
              {
                icon: Zap,
                title: "Find Vowels First",
                body: "Count your vowels (A, E, I, O, U). Every English word needs at least one. Grouping vowels together helps you see potential word structures. If you have AEIOU, try placing one vowel between consonants.",
              },
              {
                icon: Brain,
                title: "Spot Common Letter Pairs",
                body: "Look for TH, CH, SH, PH, ST, TR, CR, PR — these letter pairs occur together frequently. If you see T and H in your letters, they often belong together. Similarly, QU almost always appear as a pair.",
              },
              {
                icon: Lightbulb,
                title: "Try Common Suffixes First",
                body: "Remove potential endings: -ING, -ED, -ER, -LY, -TION. If your remaining letters form a recognizable root, you've found the word. This suffix-first approach works especially well for 6-8 letter anagrams.",
              },
              {
                icon: Search,
                title: "Write Letters in a Circle",
                body: "Physical arrangement helps your eye find patterns that your brain's linear thinking misses. Write letters in a circular arrangement and scan for words reading clockwise, counterclockwise, or across the circle.",
              },
              {
                icon: Shuffle,
                title: "Rearrange in Groups",
                body: "Sort letters alphabetically first, then rearrange. Alphabetical order reveals letter clusters you might miss in random order. NSTPREA sorted becomes AAENPRST — much easier to spot SEPARATE.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                  <Icon className="h-4 w-4 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-foreground mb-1">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Common Patterns Table */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            Common Anagram Letter Patterns
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Letter combinations that frequently appear in anagram puzzles:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Letters", "Often Becomes", "Tip"].map((h) => (
                    <th key={h} className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["AELST", "LEAST / SLATE / TALES / STALE", "5 common letters, 4+ words"],
                  ["AERST", "STARE / RATES / TEARS / ASTER", "Top Wordle opening"],
                  ["EILNST", "LISTEN / SILENT / ENLIST", "Perfect anagram trio"],
                  ["AEINR", "RAIN / NEAR / EARN / REIN", "All 4-letter combos"],
                  ["ORST", "SORT / ROTS / TORS", "Short but versatile"],
                  ["AELPR", "PALER / PEARL / LAPER / PARLE", "Useful in Scrabble"],
                ].map(([letters, words, tip], i) => (
                  <tr key={letters} className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                    <td className="py-2.5 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400 tracking-widest">{letters}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{words}</td>
                    <td className="py-2.5 text-xs text-muted-foreground">{tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Practical Walkthroughs */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Anagram Solver Walkthroughs: From Jumbled Tiles to Winning Plays
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            See how players use our Anagram Solver in real puzzle situations to uncover longer words and break stubborn deadlocks:
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "1. Spotting a 7-Letter Scrabble Bingo",
                body: "Suppose your Scrabble rack holds A, E, I, N, R, S, T — one of the strongest 7-letter stems in the game. Entering AEINRST into the Anagram Solver immediately surfaces full-rack Bingos like ANTSIER, NASTIER, RATINES, RETAINS, RETINAS, and STAINER, letting you pick whichever ending hooks onto the open board.",
              },
              {
                title: "2. Unlocking an NYT Strands Corner Cluster",
                body: "Late in an NYT Strands board, you may have eight leftover letters trapped in the upper right (such as C, H, E, S, T, N, U, T). Typing those adjacent tiles into the Anagram Solver confirms CHESTNUT in one click without spoiling any remaining theme words elsewhere on the grid.",
              },
              {
                title: "3. Cracking Cryptic Crossword & Jumble Clues",
                body: "Newspaper Jumbles and cryptic clues flag anagrams with words like 'broken', 'mixed', or 'wild'. Enter the exact clue letters into the Anagram Solver to test every valid single-word rearrangement, then match the best fit against your puzzle's definition.",
              },
              {
                title: "4. Practicing Sub-Anagrams for Wordscapes",
                body: "Wheel-based letter games award bonus coins for valid shorter words hidden inside a 6- or 7-letter ring. Running your wheel through the Anagram Solver displays every 3-, 4-, 5-, and 6-letter sub-anagram neatly separated into length tabs.",
              },
            ].map(({ title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Anagrams in Games */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
            Using an Anagram Solver in Popular Word Games
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            How anagram-solving ability directly improves performance in popular games:
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {GAME_USES.map(({ icon, game, href, desc }) => (
              <div key={game} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{icon}</span>
                  <h3 className="font-heading text-sm font-bold text-foreground">{game}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground mb-3">{desc}</p>
                <Link href={href} className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline">
                  Try {game} →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Fun Facts */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-4">
            Fun Anagram Facts
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Ancient Origins", body: "The word 'anagram' itself comes from Greek: ana (back, again) + gramma (letter). Ancient Greeks used anagrams as mystical signs and hidden messages in texts." },
              { title: "Longest Anagram Pair", body: "CONSERVATIONALISTS and CONVERSATIONALISTS are one of the longest English anagram pairs — 18 letters each, with no repeated structure." },
              { title: "Self-Referential", body: "ANAGRAM is an anagram of NAGA ARM (obscure) — but ASTRONOMER famously anagrams to MOON STARER, which poetically reflects the word's meaning." },
              { title: "In Literature", body: "Lewis Carroll was an avid anagrammer. He created the anagram WILLIAM EWART GLADSTONE → WILD AGITATOR MEANS WELL to describe a political opponent." },
            ].map(({ title, body }) => (
              <div key={title} className="rounded-xl border border-border p-4">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2">📚 {title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
            Anagram Solver Frequently Asked Questions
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
            About This Anagram Solver
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Our Anagram Solver uses a fast letter-frequency matching engine right inside your browser. For every word in our curated English dictionary, the Anagram Solver verifies that each required letter count is less than or equal to the tiles you entered — guaranteeing zero illegal duplicate letters and instant results even on mobile devices.
            </p>
            <p>
              Because the Anagram Solver groups output by length from longest to shortest, you can immediately inspect full-length rearrangements first and drop down to shorter sub-anagrams when hunting for compact plays. If you already know fixed letter slots or want to exclude gray letters, switch to our{" "}
              <Link href="/word-finder" className="text-amber-600 dark:text-amber-400 hover:underline">
                Word Finder
              </Link>{" "}
              or{" "}
              <Link href="/wordle-solver" className="text-amber-600 dark:text-amber-400 hover:underline">
                Wordle Solver
              </Link>
              .
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-amber-600 to-amber-500 p-6 sm:p-8 text-center text-white">
          <h2 className="font-heading text-2xl font-bold">More Word Game Tools</h2>
          <p className="mt-2 text-sm text-amber-100">
            Anagram Solver is just the start — explore our full toolkit.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/word-finder" className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-amber-700 transition-all hover:bg-white/90">
              Word Finder
            </Link>
            <Link href="/wordle-solver" className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10">
              Wordle Solver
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
