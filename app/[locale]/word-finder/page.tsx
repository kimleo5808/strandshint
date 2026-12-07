import WordFinderTool from "@/components/tools/WordFinderTool";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import {
  BookOpen,
  Filter,
  Hash,
  Search,
  Target,
  Zap,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

const LETTER_FREQ = [
  { letter: "E", pct: 11.2, rank: 1 },
  { letter: "A", pct: 8.5, rank: 2 },
  { letter: "R", pct: 7.6, rank: 3 },
  { letter: "I", pct: 7.5, rank: 4 },
  { letter: "O", pct: 7.2, rank: 5 },
  { letter: "T", pct: 6.9, rank: 6 },
  { letter: "N", pct: 6.6, rank: 7 },
  { letter: "S", pct: 6.3, rank: 8 },
  { letter: "L", pct: 5.5, rank: 9 },
  { letter: "C", pct: 4.5, rank: 10 },
  { letter: "U", pct: 3.6, rank: 11 },
  { letter: "D", pct: 3.4, rank: 12 },
  { letter: "P", pct: 3.2, rank: 13 },
  { letter: "M", pct: 3.0, rank: 14 },
  { letter: "H", pct: 2.5, rank: 15 },
  { letter: "G", pct: 2.2, rank: 16 },
  { letter: "B", pct: 2.1, rank: 17 },
  { letter: "F", pct: 1.8, rank: 18 },
  { letter: "Y", pct: 1.8, rank: 19 },
  { letter: "W", pct: 1.5, rank: 20 },
  { letter: "K", pct: 1.1, rank: 21 },
  { letter: "V", pct: 1.0, rank: 22 },
  { letter: "X", pct: 0.3, rank: 23 },
  { letter: "Z", pct: 0.3, rank: 24 },
  { letter: "J", pct: 0.2, rank: 25 },
  { letter: "Q", pct: 0.2, rank: 26 },
];

const POPULAR_PATTERNS = [
  { pattern: "_ _ _ _ _", example: "CRANE, SLATE, RAISE", useCase: "Wordle guesses" },
  { pattern: "CR _ _ _ _", example: "CRANE, CRISP, CRAVE", useCase: "CR- opening" },
  { pattern: "_ _ _ ING", example: "BRING, STING, CLING", useCase: "-ING ending" },
  { pattern: "_ _ _ _ S", example: "TREES, WORDS, PLANTS", useCase: "Plural words" },
  { pattern: "_ _ _ _ ED", example: "PLAYED, TALKED, MOVED", useCase: "Past tense" },
  { pattern: "UN _ _ _ _", example: "UNDER, UNITY, UNCLE", useCase: "UN- prefix" },
];

const PREFIXES = [
  { affix: "UN-", meaning: "Not / reverse of", examples: "UNDO, UNFIT, UNSURE" },
  { affix: "RE-", meaning: "Again", examples: "REDO, REPAY, REUSE" },
  { affix: "IN-", meaning: "Not / into", examples: "INPUT, INNER, INFER" },
  { affix: "PRE-", meaning: "Before", examples: "PRESS, PRIOR, PRANK" },
  { affix: "OUT-", meaning: "Beyond / outside", examples: "OUTER, OUTPUT, OUST" },
  { affix: "OVER-", meaning: "Above / excess", examples: "OVERT, OVARY" },
];

const SUFFIXES = [
  { affix: "-ING", meaning: "Present participle", examples: "BRING, STING, CLING" },
  { affix: "-ED", meaning: "Past tense", examples: "MOVED, FIXED, LIKED" },
  { affix: "-ER", meaning: "Comparative / agent", examples: "TALLER, MAKER, RIVER" },
  { affix: "-LY", meaning: "Adverb", examples: "BADLY, TRULY, EARLY" },
  { affix: "-TION", meaning: "Noun (action)", examples: "LOTION, ACTION, MOTION" },
  { affix: "-NESS", meaning: "State / quality", examples: "ILLNESS, DARKNESS" },
];

const FAQ_ITEMS = [
  {
    question: "What is a Word Finder used for?",
    answer:
      "A Word Finder helps you discover valid English words matching exact letter constraints — such as words of a specific length, containing required letters, excluding absent letters, or starting and ending with chosen letter combinations. Players rely on a Word Finder for Wordle, Scrabble, crossword puzzles, and NYT Strands.",
  },
  {
    question: "How do I use the position boxes in the Word Finder?",
    answer:
      "Each position box in the Word Finder represents a single letter slot. Type a letter in a box to lock that letter into that exact spot, or leave any box empty as a wildcard. For example, entering 'C' in slot 1 and 'N' in slot 5 lets the Word Finder return 5-letter matches like CABIN, CAJUN, or CROWN.",
  },
  {
    question: "Can I use this Word Finder for Wordle?",
    answer:
      "Yes. Set the Word Finder length to 5 letters, place green letters into their exact position boxes, type yellow letters into the Contains box, and type gray letters into the Exclude box. If you prefer automatic yellow-position exclusion, switch to our dedicated Wordle Solver.",
  },
  {
    question: "Can I use this Word Finder for NYT Strands?",
    answer:
      "Absolutely. NYT Strands theme words range from 4 to 11+ letters. Set the Word Finder length selector to match the open space on the board, enter visible adjacent letters in Contains, and cross-check the matching candidates against the daily theme clue.",
  },
  {
    question: "Does this Word Finder support wildcard or blank slots?",
    answer:
      "Yes. Every empty position box in the Word Finder automatically behaves as a wildcard matching any letter from A to Z. You can leave as many slots blank as needed and layer Contains, Excludes, Starts With, or Ends With filters on top of those blank positions.",
  },
  {
    question: "How does the Word Finder handle duplicate letters?",
    answer:
      "When you type the same letter into two position boxes, the Word Finder returns only words containing that letter in both spots. If you type a letter into Contains without locking its position, the Word Finder ensures the letter appears at least once anywhere in the candidate word.",
  },
  {
    question: "What words are included in the Word Finder database?",
    answer:
      "Our Word Finder searches a curated dictionary of common English words from 4 to 11 letters — covering everyday nouns, verbs, adjectives, and adverbs that regularly appear in modern daily word games while filtering out obscure technical jargon.",
  },
  {
    question: "How is this Word Finder different from a Wordle Solver or Anagram Solver?",
    answer:
      "A Word Finder is a pattern-based filter for known slots, prefixes, suffixes, required letters, and exclusions across 4 to 11 letters. An Anagram Solver rearranges a fixed pool of jumbled tiles, while a Wordle Solver applies full green, yellow, and gray color rules specifically for 5-letter Wordle.",
  },
];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  return constructMetadata({
    page: "WordFinder",
    title: "Word Finder — Free Letter Pattern & Word Search Tool",
    description:
      "Use our free Word Finder to search 4 to 11 letter words by exact position, required letters, exclusions, prefix, or suffix. Instant browser-based Word Finder for Wordle, NYT Strands, Scrabble, and crosswords.",
    keywords: [
      "word finder", "find words with letters", "words containing letters",
      "word search tool", "words starting with", "words ending with",
      "wordle helper", "scrabble word finder", "letter word finder",
    ],
    locale: locale as Locale,
    path: "/word-finder",
    canonicalUrl: "/word-finder",
  });
}

export default async function WordFinderPage({ params }: { params: Params }) {
  await params;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: BASE_URL },
        { name: "Word Finder", url: `${BASE_URL}/word-finder` },
      ])} />
      <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-indigo-200/50 bg-gradient-to-br from-indigo-50 via-white to-indigo-50 p-6 sm:p-8 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:via-zinc-900 dark:to-indigo-950/10 mb-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Search className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Word Tool</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Word Finder
          </h1>
          <p className="mt-2 text-muted-foreground">
            Use this free Word Finder to search words by exact length, locked positions, required letters, and exclusions — built for Wordle, NYT Strands, Scrabble, and crosswords.
          </p>
        </div>
      </header>

      {/* Tool */}
      <WordFinderTool />

      <div className="mt-10 space-y-8">

        {/* How to Use */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
            How to Use the Word Finder
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Three simple steps to find the exact word you need:
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Hash,
                step: "1",
                title: "Set Word Length",
                body: "Choose how many letters your word needs. Options range from 4 to 11 letters, covering all standard word game formats.",
              },
              {
                icon: Filter,
                step: "2",
                title: "Apply Constraints",
                body: "Use position boxes for exact letter placements, Contains for letters that must appear, Excludes for letters to avoid, and prefix/suffix shortcuts.",
              },
              {
                icon: Target,
                step: "3",
                title: "Find Words",
                body: "Click Find Words to see all matching words instantly. Results are listed alphabetically. Reset anytime to start fresh.",
              },
            ].map(({ icon: Icon, step, title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/10 font-heading text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {step}
                  </div>
                  <Icon className="h-4 w-4 text-indigo-500" />
                  <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Patterns */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            Popular Word Finder Search Patterns
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Common letter patterns players test in our Word Finder across daily puzzles:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Pattern", "Example Words", "Best For"].map((h) => (
                    <th key={h} className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {POPULAR_PATTERNS.map((p, i) => (
                  <tr key={p.pattern} className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                    <td className="py-2.5 pr-4 font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400">{p.pattern}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{p.example}</td>
                    <td className="py-2.5 text-muted-foreground">{p.useCase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Letter Frequency */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-1">
            English Letter Frequency for Word Finder Strategy
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Understanding letter frequency makes every Word Finder filter more effective — start by testing or ruling out the highest-frequency vowels and consonants first.
          </p>
          <div className="space-y-1.5">
            {LETTER_FREQ.slice(0, 12).map((l) => (
              <div key={l.letter} className="flex items-center gap-3">
                <span className="w-6 font-mono text-sm font-bold text-foreground">{l.letter}</span>
                <div className="flex-1 h-4 rounded-full bg-muted/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${(l.pct / 11.2) * 100}%` }}
                  />
                </div>
                <span className="w-10 text-right text-xs text-muted-foreground">{l.pct}%</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Showing top 12. E, A, R, I, O are the five most common letters in English — any good opening guess covers at least 3 of these.
          </p>
        </section>

        {/* Prefixes & Suffixes */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
            Common Prefixes &amp; Suffixes
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-heading text-sm font-bold text-foreground mb-4 uppercase tracking-wide">Common Prefixes</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {["Prefix", "Meaning", "Examples"].map((h) => (
                      <th key={h} className="py-1.5 pr-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {PREFIXES.map((p, i) => (
                    <tr key={p.affix} className={`border-b border-border/30 ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                      <td className="py-2 pr-3 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{p.affix}</td>
                      <td className="py-2 pr-3 text-xs text-muted-foreground">{p.meaning}</td>
                      <td className="py-2 text-xs text-muted-foreground">{p.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="font-heading text-sm font-bold text-foreground mb-4 uppercase tracking-wide">Common Suffixes</h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    {["Suffix", "Meaning", "Examples"].map((h) => (
                      <th key={h} className="py-1.5 pr-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SUFFIXES.map((p, i) => (
                    <tr key={p.affix} className={`border-b border-border/30 ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                      <td className="py-2 pr-3 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">{p.affix}</td>
                      <td className="py-2 pr-3 text-xs text-muted-foreground">{p.meaning}</td>
                      <td className="py-2 text-xs text-muted-foreground">{p.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Tips for Word Games */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
            Word Finder Tips for Popular Games
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            How to apply the Word Finder to specific games you play every day:
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: "🟩",
                game: "Wordle",
                href: "/wordle-solver",
                tips: [
                  "Set length to 5 letters",
                  "Position boxes = green letters",
                  "Contains = yellow letters",
                  "Exclude = gray letters",
                ],
              },
              {
                icon: "🔵",
                game: "NYT Strands",
                href: "/strands-hint-today",
                tips: [
                  "Try different lengths (4-11)",
                  "Use Contains for letters visible on grid",
                  "Cross-reference the theme clue",
                  "Look for -ING and -ED endings",
                ],
              },
              {
                icon: "🔤",
                game: "Scrabble & Crosswords",
                href: "/anagram-solver",
                tips: [
                  "Use position boxes for crossing letters",
                  "Filter by exact length constraint",
                  "High-value: Q, Z, X, J words",
                  "Use Ends With for open endings",
                ],
              },
            ].map(({ icon, game, href, tips }) => (
              <div key={game} className="rounded-xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{icon}</span>
                  <h3 className="font-heading text-sm font-bold text-foreground">{game}</h3>
                </div>
                <ul className="space-y-1.5">
                  {tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <Zap className="h-3 w-3 text-indigo-500 mt-0.5 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
                <Link href={href} className="mt-3 block text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                  Go to {game} →
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Practical Workflows */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Real-World Word Finder Workflows
          </h2>
          <p className="text-sm text-muted-foreground mb-5">
            Combining multiple filters in the Word Finder turns a list of thousands of entries into a handful of high-confidence answers. Here are four practical scenarios:
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "1. Breaking a 5-Letter Wordle Trap",
                body: "Suppose your Wordle grid locks _ A T C H with letters R, S, L, and N already eliminated. Entering A-T-C-H into slots 2–5 of the Word Finder and placing R, S, L, N in Excludes instantly isolates BATCH, CATCH, HATCH, MATCH, PATCH, and WATCH — letting you craft one elimination guess instead of burning four turns.",
              },
              {
                title: "2. Solving an NYT Strands Corner Cluster",
                body: "When seven unconnected tiles remain in the bottom corner of a Strands grid — say letters B, R, I, G, H, T, S around a lighting theme — set the Word Finder length to 6 or 7 and put the rarest visible consonants (like G and H) in Contains. You spot the theme word immediately without spoiling the rest of the board.",
              },
              {
                title: "3. Finding High-Value Scrabble Hooks",
                body: "Holding a tricky Q, Z, or X tile on a tight board? Use the Word Finder position boxes to anchor an existing board letter (such as E in slot 4) and put Z or Q in Contains. Filtering by exact length shows compact 4- and 5-letter plays that fit parallel lanes for double-word bonuses.",
              },
              {
                title: "4. Filling Sunday Crossword Crossings",
                body: "Crosswords often leave alternating known slots like _ R _ N _ E _ _. Drop those fixed letters directly into the Word Finder position boxes at length 8, then scan the alphabetized list against your clue's part of speech. Prefix and suffix shortcuts speed up longer 9- to 11-letter clue entries.",
              },
            ].map(({ title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">{title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tool Comparison */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold text-foreground mb-2">
            Word Finder vs. Anagram Solver vs. Wordle Solver
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            Each tool solves a slightly different puzzle problem. Use this quick comparison to pick the fastest helper for your current board:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Tool", "Best Input", "Length Support", "Ideal Game"].map((h) => (
                    <th key={h} className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/40">
                  <td className="py-2.5 pr-4 font-semibold text-indigo-600 dark:text-indigo-400">Word Finder</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">Fixed positions, prefixes, suffixes, contains &amp; excludes</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">4–11 letters</td>
                  <td className="py-2.5 text-muted-foreground">Crosswords, Strands, Scrabble</td>
                </tr>
                <tr className="border-b border-border/40 bg-muted/20">
                  <td className="py-2.5 pr-4 font-semibold text-foreground">Anagram Solver</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">Any scrambled pool of letters (order unknown)</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">2–15 letters</td>
                  <td className="py-2.5 text-muted-foreground">Scrabble racks, Jumble, Wordscapes</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-foreground">Wordle Solver</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">Green, yellow, and gray row feedback</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">5 letters</td>
                  <td className="py-2.5 text-muted-foreground">Daily NYT Wordle</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
            Word Finder Frequently Asked Questions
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
            About This Word Finder
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              This Word Finder searches a curated dictionary of common English words from 4 to 11 letters — the same word lists powering our daily puzzle guides and practice variants. The Word Finder index focuses on everyday nouns, verbs, adjectives, and adverbs that regularly appear in NYT Strands, Wordle, and crosswords, while filtering out archaic or overly obscure terms.
            </p>
            <p>
              Our Word Finder runs entirely inside your browser with zero server round-trips. Every filter you set — exact letter slots, Contains, Excludes, Starts With, and Ends With — updates instantaneously so you can iterate through constraints in seconds without losing your place in the puzzle.
            </p>
            <p>
              For the best Wordle-specific assistance, try our dedicated{" "}
              <Link href="/wordle-solver" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                Wordle Solver
              </Link>{" "}
              which handles the green/yellow/gray color logic automatically. For anagrams and word unscrambling, use the{" "}
              <Link href="/anagram-solver" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                Anagram Solver
              </Link>
              .
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-2xl bg-gradient-to-br from-indigo-700 to-indigo-600 p-6 sm:p-8 text-center text-white">
          <h2 className="font-heading text-2xl font-bold">More Word Game Tools</h2>
          <p className="mt-2 text-sm text-indigo-100">
            Combine the Word Finder with our other tools for maximum word game coverage.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/wordle-solver" className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-indigo-700 transition-all hover:bg-white/90">
              Wordle Solver
            </Link>
            <Link href="/anagram-solver" className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10">
              Anagram Solver
            </Link>
            <Link href="/strands-hint-today" className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10">
              <BookOpen className="inline h-4 w-4 mr-1" />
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
