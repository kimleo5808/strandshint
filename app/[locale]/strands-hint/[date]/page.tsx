import { StrandsGrid } from "@/components/strands/StrandsGrid";
import { StrandsHintLadder } from "@/components/strands/StrandsHintLadder";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import {
  getAllPuzzles,
  getLatestPuzzle,
  getPuzzleByDate,
  getRecentPuzzles,
} from "@/lib/strands-data";
import {
  isWithinIndexWindow,
  STRANDS_INDEX_WINDOW_DAYS,
} from "@/lib/puzzle-indexing";
import {
  generateOverview,
  generateStrategyTips,
  generateFAQ,
  getWordStats,
  coordLabel,
} from "@/lib/strands-analysis";
import { articleSchema, breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import dayjs from "dayjs";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  BookOpen,
  Lightbulb,
  Target,
  Zap,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Params = Promise<{ locale: string; date: string }>;

/* ── metadata ───────────────────────────────────────────── */
// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, date } = await params;
  const [puzzle, latest] = await Promise.all([
    getPuzzleByDate(date),
    getLatestPuzzle(),
  ]);
  if (!puzzle) return {};

  const formattedDate = dayjs(date).format("MMMM D, YYYY");
  const shortDate = dayjs(date).format("MMM D, YYYY");
  const shouldIndex = isWithinIndexWindow(
    date,
    latest?.printDate,
    STRANDS_INDEX_WINDOW_DAYS
  );

  return constructMetadata({
    page: "Daily",
    title: `Strands #${puzzle.id} (${shortDate}) — Play, Hints & Answer`,
    description: `Play NYT Strands #${puzzle.id} (${formattedDate}) free or use spoiler-free progressive hints for "${puzzle.clue}". Includes Spangram clues, theme words, and full solution.`,
    keywords: [
      `strands hint ${date}`,
      `strands answers ${formattedDate}`,
      `nyt strands ${formattedDate}`,
      `strands puzzle #${puzzle.id}`,
      "strands archive free",
      "play past strands",
      "strands spangram",
    ],
    noIndex: !shouldIndex,
    locale: locale as Locale,
    path: `/strands-hint/${date}`,
    canonicalUrl: `/strands-hint/${date}`,
  });
}

/* ── page ────────────────────────────────────────────────── */
export default async function DailyPuzzlePage({
  params,
}: {
  params: Params;
}) {
  const { date } = await params;
  const puzzle = await getPuzzleByDate(date);

  if (!puzzle) {
    notFound();
  }

  const allPuzzles = await getAllPuzzles();
  const currentIndex = allPuzzles.findIndex((p) => p.printDate === date);
  const prevPuzzle =
    currentIndex < allPuzzles.length - 1 ? allPuzzles[currentIndex + 1] : null;
  const nextPuzzle =
    currentIndex > 0 ? allPuzzles[currentIndex - 1] : null;
  const recentPuzzles = await getRecentPuzzles(10);

  const formattedDate = dayjs(puzzle.printDate).format("MMMM D, YYYY");
  const dayOfWeek = dayjs(puzzle.printDate).format("dddd");

  const faqItems = generateFAQ(puzzle);
  const strategyTips = generateStrategyTips(puzzle);
  const overview = generateOverview(puzzle);
  const wordStats = getWordStats(puzzle);

  // Related puzzles (3 closest, excluding current)
  const relatedPuzzles = recentPuzzles
    .filter((p) => p.printDate !== puzzle.printDate)
    .slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 grid-bg">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          {
            name: "Strands Hint",
            url: `${BASE_URL}/strands-hint`,
          },
          {
            name: `Puzzle #${puzzle.id}`,
            url: `${BASE_URL}/strands-hint/${date}`,
          },
        ])}
      />
      <JsonLd
        data={articleSchema({
          title: `Strands #${puzzle.id} Answer & Hints — ${formattedDate}`,
          description: `Complete hints, answers, and analysis for NYT Strands puzzle #${puzzle.id} on ${formattedDate}.`,
          url: `${BASE_URL}/strands-hint/${date}`,
          datePublished: puzzle.printDate,
          dateModified: puzzle.printDate,
        })}
      />
      <JsonLd
        data={faqPageSchema(
          faqItems.map((f) => ({ question: f.q, answer: f.a }))
        )}
      />

      {/* ── Prev / Next nav ──────────────────────────────── */}
      <nav className="flex items-center justify-between mb-6">
        {prevPuzzle ? (
          <Link
            href={`/strands-hint/${prevPuzzle.printDate}`}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Link>
        ) : (
          <span />
        )}
        {nextPuzzle ? (
          <Link
            href={`/strands-hint/${nextPuzzle.printDate}`}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            Next
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <span />
        )}
      </nav>

      {/* ── Title ────────────────────────────────────────── */}
      <header className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-2">
          <Calendar className="h-4 w-4" />
          <span>
            {dayOfWeek}, {formattedDate}
          </span>
        </div>
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Strands #{puzzle.id} Hints &amp; Answer
        </h1>
        <p className="mt-2 text-muted-foreground">({formattedDate})</p>
        <p className="mt-4 text-lg font-bold text-primary">
          Theme: &ldquo;{puzzle.clue}&rdquo;
        </p>
        <p className="mt-2 text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Find {puzzle.themeWords.length} theme words and the Spangram on
          today&apos;s 6×8 letter grid. Use the progressive hints below if
          you need help!
        </p>
      </header>

      {/* ── 3-column highlight cards ─────────────────────── */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <Lightbulb className="mx-auto h-8 w-8 text-amber-500 mb-3" />
          <h3 className="font-heading text-sm font-bold text-foreground">
            Progressive Hints
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Start with gentle clues, reveal more only when you need them
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <Target className="mx-auto h-8 w-8 text-primary mb-3" />
          <h3 className="font-heading text-sm font-bold text-foreground">
            Full Answer
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Complete solution with Spangram, theme words, and solved grid
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <Zap className="mx-auto h-8 w-8 text-purple-500 mb-3" />
          <h3 className="font-heading text-sm font-bold text-foreground">
            Strategy Tips
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Learn the patterns and strategies behind today&apos;s puzzle
          </p>
        </div>
      </section>

      {/* ── Playable Letter Grid ─────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-8 mb-8 shadow-sm">
        <h2 className="text-center font-heading text-lg font-bold text-foreground mb-1">
          Play Strands #{puzzle.id} Free
        </h2>
        <p className="text-center text-xs text-muted-foreground mb-5">
          Theme: &ldquo;{puzzle.clue}&rdquo; · {puzzle.themeWords.length} theme words + 1 Spangram
        </p>
        <StrandsGrid puzzle={puzzle} interactive />
      </section>

      {/* ── Main content + Sidebar ───────────────────────── */}
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Main content */}
        <div className="flex-1 space-y-6 min-w-0">
          {/* Progressive hint ladder */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <StrandsHintLadder puzzle={puzzle} variant="full" />
          </section>

          {/* ── Answer & Full Analysis ────────────────────── */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-5">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-xl font-bold text-foreground">
                Strands #{puzzle.id} Full Analysis
              </h2>
            </div>

            {/* Overview */}
            <p className="text-sm leading-relaxed text-muted-foreground mb-8">
              {overview}
            </p>

            {/* Spangram breakdown */}
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              Spangram
            </h3>
            <div className="rounded-xl border border-strands-spangram/30 bg-strands-spangram/10 p-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full bg-strands-spangram" />
                <span className="font-heading text-sm font-bold uppercase tracking-wide text-foreground">
                  {puzzle.spangram}
                </span>
                <span className="ml-auto text-xs font-medium text-strands-spangram">
                  {puzzle.spangram.length} letters
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The Spangram &ldquo;{puzzle.spangram}&rdquo; spans the entire board from one edge to the other.
                It encapsulates the theme clue &ldquo;{puzzle.clue}&rdquo; and is highlighted in gold/yellow when found.
              </p>
            </div>

            {/* Theme words breakdown */}
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              Theme Words ({puzzle.themeWords.length})
            </h3>
            <div className="rounded-xl border border-strands-theme/30 bg-strands-theme/10 p-4 mb-8">
              <div className="flex flex-wrap gap-1.5 mb-3">
                {puzzle.themeWords.map((word) => (
                  <span
                    key={word}
                    className="rounded-md bg-strands-theme/15 px-2.5 py-1 text-xs font-bold text-foreground uppercase"
                  >
                    {word}
                  </span>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                All {puzzle.themeWords.length} theme words relate to the clue &ldquo;{puzzle.clue}&rdquo;.
                Theme words are highlighted in blue when found on the grid.
                They range from {Math.min(...puzzle.themeWords.map(w => w.length))} to {Math.max(...puzzle.themeWords.map(w => w.length))} letters in length.
              </p>
            </div>

            {/* Word reference table */}
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              Word Reference Table
            </h3>
            <div className="overflow-x-auto mb-8">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-2.5 text-left font-heading font-bold text-foreground">
                      Word
                    </th>
                    <th className="px-4 py-2.5 text-left font-heading font-bold text-foreground">
                      Type
                    </th>
                    <th className="px-4 py-2.5 text-left font-heading font-bold text-foreground">
                      Length
                    </th>
                    <th className="px-4 py-2.5 text-left font-heading font-bold text-foreground">
                      Starts at
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50 bg-amber-50/50 dark:bg-amber-900/5">
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground uppercase">
                      {puzzle.spangram}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-strands-spangram" />
                        <span className="text-strands-spangram font-medium">Spangram</span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {puzzle.spangram.length} letters
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {coordLabel(puzzle.spangramCoords?.[0])}
                    </td>
                  </tr>
                  {wordStats.map((stat) => (
                    <tr
                      key={stat.word}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-foreground uppercase">
                        {stat.word}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-strands-theme" />
                          <span className="text-muted-foreground">Theme Word</span>
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {stat.length} letters
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {stat.startLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Strategy tips */}
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              Strategy Tips for Strands #{puzzle.id}
            </h3>
            <ul className="space-y-3 mb-8">
              {strategyTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tip}
                  </p>
                </li>
              ))}
            </ul>

            {/* FAQ */}
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h3>
            <div className="space-y-4">
              {faqItems.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border bg-muted/20 p-4"
                >
                  <h4 className="text-sm font-bold text-foreground mb-2">
                    {faq.q}
                  </h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Related Puzzles ───────────────────────────── */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              Related Strands Puzzles
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {relatedPuzzles.map((p) => (
                <Link
                  key={p.printDate}
                  href={`/strands-hint/${p.printDate}`}
                  className="group rounded-xl border border-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="inline-block rounded-md bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                    Puzzle #{p.id}
                  </span>
                  <p className="mt-2 text-xs font-medium text-muted-foreground">
                    {dayjs(p.printDate).format("MMMM D, YYYY")}
                  </p>
                  <p className="mt-1 text-xs text-foreground font-bold truncate">
                    &ldquo;{p.clue}&rdquo;
                  </p>
                  <span className="mt-2 flex items-center gap-1 text-xs font-medium text-primary">
                    View Hints
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
            <div className="mt-4 text-center">
              <Link
                href="/strands-hint"
                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                View All Strands Hints &amp; Answers →
              </Link>
            </div>
          </section>

          {/* ── Bottom prev/next navigation ───────────────── */}
          <nav className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            {prevPuzzle ? (
              <Link
                href={`/strands-hint/${prevPuzzle.printDate}`}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>
                  #{prevPuzzle.id} — {dayjs(prevPuzzle.printDate).format("MMM D")}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {nextPuzzle ? (
              <Link
                href={`/strands-hint/${nextPuzzle.printDate}`}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                <span>
                  #{nextPuzzle.id} — {dayjs(nextPuzzle.printDate).format("MMM D")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </div>

        {/* ── Sidebar ────────────────────────────────────── */}
        <aside className="w-full lg:w-72 shrink-0">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sticky top-24">
            <h3 className="font-heading text-sm font-bold text-foreground mb-3">
              More Strands Hints
            </h3>
            <div className="space-y-1">
              {recentPuzzles
                .filter((p) => p.printDate !== puzzle.printDate)
                .slice(0, 8)
                .map((p) => (
                  <Link
                    key={p.printDate}
                    href={`/strands-hint/${p.printDate}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-primary/5"
                  >
                    <span className="font-medium text-foreground">
                      Strands Hints #{p.id}
                    </span>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  </Link>
                ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <Link
                href="/strands-hint"
                className="block text-center text-xs font-medium text-primary hover:text-primary/80 transition-colors"
              >
                All Strands Hints →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  const allPuzzles = await getAllPuzzles();
  const params: { locale: string; date: string }[] = [];

  for (const locale of LOCALES) {
    for (const puzzle of allPuzzles.slice(0, 60)) {
      params.push({ locale, date: puzzle.printDate });
    }
  }

  return params;
}
