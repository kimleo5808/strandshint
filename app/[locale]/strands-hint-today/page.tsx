import { StrandsGrid } from "@/components/strands/StrandsGrid";
import { StrandsHintLadder } from "@/components/strands/StrandsHintLadder";
import { BASE_URL } from "@/config/site";
import { GUIDES } from "@/data/guides";
import { Locale, LOCALES } from "@/i18n/routing";
import { Link as I18nLink } from "@/i18n/routing";
import { getLatestPuzzle, getRecentPuzzles } from "@/lib/strands-data";
import { getDifficulty, getSpangramDirection } from "@/lib/strands-hints";
import {
  coordLabel,
  generateOverview,
  generateStrategyTips,
  generateFAQ,
  getWordSetFacts,
  getWordStats,
} from "@/lib/strands-analysis";
import {
  articleSchema,
  breadcrumbSchema,
  faqPageSchema,
  JsonLd,
} from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import dayjs from "dayjs";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Grid3X3,
  Lightbulb,
  Target,
  Zap,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

// Icons rotated across the per-puzzle strategy tips generated at request time.
const TIP_ICONS = [Target, Zap, Grid3X3, BookOpen];

// Evergreen "how the game works" questions merged with today's per-puzzle FAQ.
const GENERAL_FAQ_ITEMS = [
  {
    question: "How should I use a Strands hint today without spoiling the puzzle?",
    answer:
      "Start with Step 1 in our Strands hint today ladder, which only reveals the Spangram's length and starting edge. If you are still stuck after checking the interactive grid, open the spoiler-free coordinate table or first letters next, and leave the full solution closed until the very end.",
  },
  {
    question: "When does the new Strands hint today go live?",
    answer:
      "The official NYT Strands puzzle releases every day at midnight Eastern Time (ET). Our Strands hint today page refreshes automatically shortly after midnight with the new playable board, Spangram direction, coordinate clues, and full answers.",
  },
  {
    question: "What happens when I find non-theme words in Strands?",
    answer:
      "In the official NYT Strands game, every three valid 4+ letter non-theme words fill your hint meter and earn one in-game hint that highlights the letters of an unsolved word. You can also practice that same 3-word hint meter on our playable board above, or open any Strands hint today tier on demand.",
  },
  {
    question: "Where can I find yesterday's Strands hint and older puzzles?",
    answer:
      "Visit our Yesterday's Strands Answer page for the previous day's full breakdown, or browse the complete NYT Strands Archive to replay hundreds of past puzzles free without a paywall.",
  },
  {
    question: "Why does the Spangram matter so much in a Strands hint today?",
    answer:
      "The Spangram stretches from one edge of the 6×8 board to the opposite edge and sums up the exact category behind the daily clue. Finding it early splits the grid into smaller pockets and makes every remaining word far easier to spot.",
  },
];

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;
  const puzzle = await getLatestPuzzle();
  const shortDate = puzzle
    ? dayjs(puzzle.printDate).format("MMM D")
    : "Today";
  const fullDate = puzzle
    ? dayjs(puzzle.printDate).format("MMM D, YYYY")
    : "Today";
  const title = puzzle
    ? `Strands Hint Today (${shortDate}, #${puzzle.id}) — Answers`
    : `Strands Hint Today — Spangram & Board Answers`;
  const description = puzzle
    ? `Need a Strands hint today? Play NYT Strands #${puzzle.id} (${fullDate}) free or use spoiler-free Spangram clues, coordinate hints, and answers for "${puzzle.clue}".`
    : `Get a spoiler-free Strands hint today with progressive Spangram clues, playable 6×8 board, and full answers for the daily NYT Strands puzzle.`;

  return constructMetadata({
    page: "StrandsHintToday",
    title,
    description,
    keywords: [
      "strands hint today",
      "strands hint",
      "nyt strands hint today",
      "strands answers today",
      "strands puzzle today",
      "spangram hint today",
      ...(puzzle ? [`strands #${puzzle.id}`, `strands ${shortDate}`] : []),
    ],
    locale: locale as Locale,
    path: `/strands-hint-today`,
    canonicalUrl: `/strands-hint-today`,
  });
}

export default async function StrandsHintTodayPage({
  params,
}: {
  params: Params;
}) {
  await params;
  const puzzle = await getLatestPuzzle();
  const recentPuzzles = await getRecentPuzzles(8);

  if (!puzzle) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-heading text-3xl font-bold">No Puzzle Available</h1>
        <p className="mt-4 text-muted-foreground">
          Today&apos;s puzzle hasn&apos;t been loaded yet. Check back soon!
        </p>
      </div>
    );
  }

  const formattedDate = dayjs(puzzle.printDate).format("MMMM D, YYYY");
  const shortDate = dayjs(puzzle.printDate).format("MMM D, YYYY");
  const dayOfWeek = dayjs(puzzle.printDate).format("dddd");
  const difficulty = getDifficulty(puzzle);
  const dir = getSpangramDirection(puzzle);
  const facts = getWordSetFacts(puzzle);
  const wordStats = getWordStats(puzzle);
  const overview = generateOverview(puzzle);
  const strategyTips = generateStrategyTips(puzzle);
  const faqItems = [
    ...generateFAQ(puzzle).map((f) => ({ question: f.q, answer: f.a })),
    ...GENERAL_FAQ_ITEMS,
  ];

  const guides = GUIDES.slice(0, 6);
  const spangramStart = coordLabel(puzzle.spangramCoords?.[0]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 grid-bg">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          {
            name: "Strands Hint Today",
            url: `${BASE_URL}/strands-hint-today`,
          },
        ])}
      />
      <JsonLd
        data={articleSchema({
          title: `Strands Hint Today — ${shortDate} (Puzzle #${puzzle.id})`,
          description: `Spoiler-free hints, Spangram direction, coordinate clues, and full answers for NYT Strands #${puzzle.id} (${formattedDate}).`,
          url: `${BASE_URL}/strands-hint-today`,
          datePublished: puzzle.printDate,
          dateModified: puzzle.printDate,
        })}
      />
      <JsonLd data={faqPageSchema(faqItems)} />

      {/* Title Header */}
      <header className="text-center mb-8">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
          <Calendar className="h-4 w-4" />
          <span>
            {dayOfWeek}, {formattedDate}
          </span>
          <span className="mx-1">&middot;</span>
          <span>Puzzle #{puzzle.id}</span>
          <span className="mx-1">&middot;</span>
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-bold ${
              difficulty.level === 1
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : difficulty.level === 2
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
            }`}
          >
            {difficulty.label}
          </span>
        </div>
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Strands Hint Today — {shortDate} (Puzzle #{puzzle.id})
        </h1>
        <p className="mt-2 max-w-2xl mx-auto text-muted-foreground">
          Looking for a spoiler-free Strands hint today?
          Play the interactive board for &ldquo;{puzzle.clue}&rdquo; or unlock progressive clues one
          step at a time — from Spangram direction and starting coordinates to the full answers.
        </p>
      </header>

      {/* Above-the-fold equal-height workspace: Playable Grid + Progressive Hint Ladder */}
      <div className="grid gap-6 lg:grid-cols-12 items-stretch mb-10">
        <section className="lg:col-span-6 flex flex-col justify-center rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <h2 className="text-center font-heading text-lg font-bold text-foreground mb-1">
            Play Today&apos;s Strands Board
          </h2>
          <p className="text-center text-xs text-muted-foreground mb-4">
            Theme: &ldquo;{puzzle.clue}&rdquo; · {puzzle.themeWords.length} board words + 1 Spangram
          </p>
          <StrandsGrid puzzle={puzzle} interactive />
        </section>

        <section className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
          <StrandsHintLadder puzzle={puzzle} variant="full" />
        </section>
      </div>

      {/* Spoiler-Free Quick Summary (GEO / Featured Snippet friendly) */}
      <section className="mb-8 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <h2 className="font-heading text-base font-bold text-foreground mb-2">
          Quick Summary — NYT Strands #{puzzle.id} ({shortDate})
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Today&apos;s NYT Strands puzzle (#{puzzle.id}, {formattedDate}) uses the theme clue{" "}
          <span className="font-semibold text-foreground">&ldquo;{puzzle.clue}&rdquo;</span> and
          rates as <span className="font-semibold text-foreground">{difficulty.label}</span>. The
          board contains {facts.count} theme words ({facts.shortest}–{facts.longest} letters) plus a{" "}
          {puzzle.spangram.length}-letter Spangram that {dir.description} starting at {spangramStart}.
          Use the playable 6×8 grid above to test paths live, or open one hint rung at a time without
          spoiling the full solution.
        </p>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex-1 min-w-0 space-y-10">
          {/* Spoiler-Free Word Coordinate Clue Table */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              <h2 className="font-heading text-xl font-bold text-foreground">
                Strands Hint Today: Spoiler-Free Coordinate Table
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground mb-5">
              Want a gentle Strands hint today without
              seeing the answers themselves? Each row below gives the word length, starting letter,
              and exact starting cell on the 6×8 board for puzzle #{puzzle.id} ({shortDate}).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-3 py-2.5 text-left font-heading font-bold text-foreground">
                      Entry
                    </th>
                    <th className="px-3 py-2.5 text-left font-heading font-bold text-foreground">
                      Type
                    </th>
                    <th className="px-3 py-2.5 text-left font-heading font-bold text-foreground">
                      Length
                    </th>
                    <th className="px-3 py-2.5 text-left font-heading font-bold text-foreground">
                      First Letter
                    </th>
                    <th className="px-3 py-2.5 text-left font-heading font-bold text-foreground">
                      Starts At
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50 bg-amber-50/60 dark:bg-amber-900/10">
                    <td className="px-3 py-2.5 font-semibold text-foreground">
                      Spangram
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
                        <span className="h-2 w-2 rounded-full bg-strands-spangram" />
                        Edge-to-Edge
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {puzzle.spangram.length} letters
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-foreground">
                      {puzzle.spangram[0]?.toUpperCase()}
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">
                      {spangramStart}
                    </td>
                  </tr>
                  {wordStats.map((stat, idx) => (
                    <tr
                      key={stat.word}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-3 py-2.5 font-medium text-foreground">
                        Word #{idx + 1}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-strands-theme" />
                          Board Word
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {stat.length} letters
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-foreground">
                        {stat.word[0]?.toUpperCase()}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {stat.startLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Row 1 is the top row and Column 1 is the leftmost column. Use these positions as a
              targeted Strands hint today before revealing any full words in the ladder above.
            </p>
          </section>

          {/* How to Use Today's Strands Hint Step by Step */}
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              How to Use a Strands Hint Today Step by Step
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Every player gets stuck at a different moment. Following a structured{" "}
              Strands hint today workflow keeps the
              satisfaction of solving puzzle #{puzzle.id} yourself instead of spoiling the entire
              board at once:
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {[
                {
                  step: "Step 1 · Decode the Clue",
                  body: `Start with the daily prompt "${puzzle.clue}" and our Step 1 Spangram direction clue (${puzzle.spangram.length} letters, ${dir.description}). Checking the edge alone is often the only Strands hint today you need to unlock the category.`,
                },
                {
                  step: "Step 2 · Pin One Anchor Position",
                  body: `If the Spangram still hides, scan the spoiler-free coordinate table above for the longest word (${facts.longest} letters). Long paths have far fewer valid twists, so locating one opening cell breaks the board open.`,
                },
                {
                  step: "Step 3 · Check Opening Letters",
                  body: `When only two or three pockets remain, open Levels 2 or 3 in the Strands hint today ladder to view first letters or two-letter prefixes. Pairing a starting letter with leftover unused tiles usually solves the corner immediately.`,
                },
                {
                  step: "Step 4 · Confirm on the Board",
                  body: `Switch the grid to Reveal Words or open Level 6 only when you want full confirmation. Because every tile on the 6×8 grid belongs to exactly one answer, tracing verified paths teaches patterns you can reuse tomorrow.`,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <h3 className="font-heading text-sm font-bold text-primary mb-2">
                    {item.step}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Strategy Tips */}
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Today&apos;s Strands Strategy Tips (Puzzle #{puzzle.id})
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Board-specific advice built from puzzle #{puzzle.id}&apos;s real coordinates and word
              lengths — tailored for your Strands hint today:
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {strategyTips.map((tip, i) => {
                const Icon = TIP_ICONS[i % TIP_ICONS.length];
                return (
                  <div
                    key={i}
                    className="rounded-xl border border-primary/20 bg-card p-5"
                  >
                    <Icon className="h-4 w-4 text-primary mb-2" />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {tip}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Difficulty Analysis */}
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Strands Hint Today: Puzzle #{puzzle.id} Difficulty Analysis
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Understanding why today&apos;s board plays as {difficulty.label.toLowerCase()} makes
              every Strands hint today easier to turn
              into a quick solve:
            </p>
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border-l-4 border-l-amber-500 border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                  The Spangram Path
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Today&apos;s Spangram spans {puzzle.spangram.length} letters and{" "}
                  {dir.description}, beginning at {spangramStart}. Tracing it early from the{" "}
                  {dir.startEdge} edge divides the 6×8 grid into separate pockets and locks in the
                  exact idea behind &ldquo;{puzzle.clue}&rdquo;, which turns the rest of your{" "}
                  Strands hint today search into simple
                  cleanup.
                </p>
              </div>
              <div className="rounded-xl border-l-4 border-l-strands-theme border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                  Board Word Length &amp; First-Letter Spread
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Puzzle #{puzzle.id} hides {facts.count} category words ranging from{" "}
                  {facts.shortest} to {facts.longest} letters (averaging {facts.avgLength} letters
                  per word, filling all {facts.totalLetters} tiles on the grid).{" "}
                  {facts.sharedFirstLetters.length
                    ? `Pay close attention to repeated opening letters (${facts.sharedFirstLetters.join(", ")}) — more than one answer starts the same way, so spotting the first match does not rule out another nearby.`
                    : `Every hidden word starts with a distinct letter (${facts.firstLetters.join(", ")}), so once you place a word you can safely exclude its opening letter everywhere else.`}
                </p>
              </div>
              <div className="rounded-xl border-l-4 border-l-emerald-500 border border-border bg-card p-5">
                <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                  Recommended Solving Order
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  By our board heuristic, puzzle #{puzzle.id} rates as{" "}
                  {difficulty.label.toLowerCase()}. Read the clue, hunt the Spangram from the{" "}
                  {dir.startEdge} edge, then clear corners with shorter {facts.shortest}-letter
                  answers before tackling the {facts.longest}-letter standout. If a single corner
                  stalls you, use one targeted Strands hint today{" "}
                  from the coordinate table rather than revealing the whole board.
                </p>
              </div>
            </div>
          </section>

          {/* How Strands Works */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              How NYT Strands Works &amp; In-Game Hint Rules
            </h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                NYT Strands presents a fresh 6×8 letter grid every day alongside a short thematic
                clue. Your goal is to connect neighboring tiles horizontally, vertically, or
                diagonally to uncover every hidden answer belonging to that category, plus one
                gold-highlighted Spangram that connects two opposite sides of the grid.
              </p>
              <p>
                <strong className="font-semibold text-foreground">
                  No Wasted Letters:
                </strong>{" "}
                Unlike traditional newspaper word searches, every single one of the 48 letters on
                a Strands board is used once and never overlaps another answer. That rule makes
                process of elimination your strongest tool — as soon as four or five words turn
                blue, the leftover island of letters tightly constrains whatever remains.
              </p>
              <p>
                <strong className="font-semibold text-foreground">
                  Official Hint System vs. Progressive Clues:
                </strong>{" "}
                Inside the official NYT app, finding any three valid 4+ letter words that do not
                belong to the daily category earns one hint token, which circles the letters of an
                unsolved word. Using a structured Strands hint today{" "}
                here gives you finer control: you can check just the Spangram edge, one starting
                coordinate, or opening letters without burning extra guesses.
              </p>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="w-full lg:w-72 shrink-0">
          <div className="space-y-5 sticky top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                Recent Strands Puzzles
              </h3>
              <div className="space-y-1">
                {recentPuzzles
                  .filter((p) => p.printDate !== puzzle.printDate)
                  .slice(0, 7)
                  .map((p) => (
                    <Link
                      key={p.printDate}
                      href={`/strands-hint/${p.printDate}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-primary/5"
                    >
                      <span className="font-medium text-foreground">
                        Puzzle #{p.id} · {dayjs(p.printDate).format("MMM D")}
                      </span>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    </Link>
                  ))}
              </div>
              <div className="mt-3 pt-3 border-t border-border flex flex-col gap-2">
                <Link
                  href="/strands-hint-yesterday"
                  className="block rounded-lg bg-muted/60 px-3 py-2 text-center text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                >
                  Yesterday&apos;s Strands Answer →
                </Link>
                <Link
                  href="/strands-hint"
                  className="block text-center text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  Play Full Free Archive →
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
              <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                Quick Facts — #{puzzle.id}
              </h3>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="font-semibold text-foreground">{shortDate}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Difficulty</dt>
                  <dd className="font-semibold text-foreground">{difficulty.label}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Spangram Length</dt>
                  <dd className="font-semibold text-foreground">
                    {puzzle.spangram.length} letters
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Spangram Edge</dt>
                  <dd className="font-semibold text-foreground capitalize">
                    {dir.startEdge} ({dir.orientation})
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Word Count</dt>
                  <dd className="font-semibold text-foreground">
                    {facts.count} + 1 Spangram
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Word Lengths</dt>
                  <dd className="font-semibold text-foreground">
                    {facts.shortest}–{facts.longest} letters
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>

      {/* Guide Navigation */}
      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Strands Strategy Guides &amp; Pattern Playbooks
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Want to need fewer clues tomorrow? Explore our in-depth solving guides alongside your{" "}
          Strands hint today:
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <I18nLink
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              prefetch={false}
              className="group flex items-center gap-3 rounded-xl border border-primary/20 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <span className="text-xl">{guide.icon}</span>
              <div className="min-w-0">
                <span className="block text-sm font-semibold text-foreground group-hover:text-primary truncate">
                  {guide.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {guide.readTime}
                </span>
              </div>
            </I18nLink>
          ))}
        </div>

        {/* Guides callout */}
        <div className="mt-6 rounded-2xl bg-primary p-6 text-center text-primary-foreground sm:p-8">
          <h3 className="font-heading text-lg font-bold">
            Want More Than a Strands Hint Today?
          </h3>
          <p className="mt-2 text-sm text-primary-foreground/80">
            Practice on hundreds of free past NYT Strands boards in our playable archive or sharpen
            your Spangram recognition with our strategy playbooks.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <I18nLink
              href="/strands-hint"
              prefetch={false}
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
            >
              Play Free Archive
            </I18nLink>
            <I18nLink
              href="/guides/advanced-techniques"
              prefetch={false}
              className="rounded-lg border-2 border-white px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-primary"
            >
              Expert Techniques
            </I18nLink>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mt-12">
        <h2 className="font-heading text-2xl font-bold text-foreground text-center">
          Strands Hint Today — Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-4 max-w-3xl mx-auto">
          {faqItems.map((item) => (
            <div
              key={item.question}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <h3 className="font-heading text-sm font-bold text-primary mb-2">
                {item.question}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* About Today's Puzzle */}
      <section className="mt-12 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-4">
          About Today&apos;s Strands Hint &amp; Puzzle #{puzzle.id} Overview
        </h2>
        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>{overview}</p>
          <p>
            Whether you came looking for a gentle Strands hint today{" "}
            to confirm the Spangram direction or wanted to double-check a stubborn corner word, our
            progressive format keeps you in full control. Every letter on the 6×8 grid is accounted
            for once, which means confirming even one awkward word immediately narrows down every
            adjacent cluster.
          </p>
          <p>
            Bookmark this Strands hint today page and
            check back after midnight Eastern Time for tomorrow&apos;s playable board, fresh
            coordinate clues, and spoiler-free answers — or explore our{" "}
            <Link href="/strands-statistics" className="font-medium text-primary hover:underline">
              Strands Statistics
            </Link>{" "}
            and{" "}
            <Link href="/connections-hint-today" className="font-medium text-primary hover:underline">
              Today&apos;s Connections Hints
            </Link>{" "}
            while you wait for the next reset.
          </p>
        </div>
      </section>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
