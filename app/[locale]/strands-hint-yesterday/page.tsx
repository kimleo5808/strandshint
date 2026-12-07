import { StrandsGrid, StrandsGridStatic } from "@/components/strands/StrandsGrid";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { getRecentPuzzles, getYesterdayPuzzle } from "@/lib/strands-data";
import { getDifficulty, getSpangramDirection } from "@/lib/strands-hints";
import {
  coordLabel,
  generateFAQ,
  generateOverview,
  generateStrategyTips,
  getWordSetFacts,
  getWordStats,
} from "@/lib/strands-analysis";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import dayjs from "dayjs";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Gamepad2,
  Lightbulb,
  Target,
  Trophy,
} from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;
  const puzzle = await getYesterdayPuzzle();
  const shortDate = puzzle
    ? dayjs(puzzle.printDate).format("MMM D, YYYY")
    : "Yesterday";
  const title = puzzle
    ? `Yesterday's Strands Answer (${shortDate}, #${puzzle.id}) — Full Solution`
    : `Yesterday's Strands Answer — Spangram & Full Solution`;
  const description = puzzle
    ? `Check yesterday's Strands answer for ${shortDate} (Puzzle #${puzzle.id}) — replay the 6×8 board free or view the Spangram, every word, coordinates, and breakdown for "${puzzle.clue}".`
    : `See yesterday's Strands answer with the full Spangram, every board word, solved grid, and strategy takeaways.`;

  return constructMetadata({
    page: "StrandsYesterday",
    title,
    description,
    keywords: [
      "yesterday's strands answer",
      "yesterday strands answer",
      "strands answer yesterday",
      "strands answer",
      "nyt strands yesterday",
      "strands yesterday solution",
      "strands previous puzzle",
    ],
    locale: locale as Locale,
    path: `/strands-hint-yesterday`,
    canonicalUrl: `/strands-hint-yesterday`,
  });
}

export default async function StrandsYesterdayPage({
  params,
}: {
  params: Params;
}) {
  await params;
  const puzzle = await getYesterdayPuzzle();
  const recentPuzzles = await getRecentPuzzles(7);

  if (!puzzle) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-heading text-3xl font-bold">No Data Available</h1>
        <p className="mt-4 text-muted-foreground">
          Yesterday&apos;s puzzle data hasn&apos;t been loaded yet.
        </p>
        <Link
          href="/strands-hint"
          className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground"
        >
          Browse Archive
        </Link>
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
  const spangramStart = coordLabel(puzzle.spangramCoords?.[0]);

  const evergreenFaq = [
    {
      question: "Can I still replay yesterday's Strands puzzle for free?",
      answer:
        "The official NYT Games app switches to the new puzzle at midnight Eastern Time and locks past puzzles behind a subscription. Right here on our yesterday's Strands answer page, you can replay yesterday's full 6×8 board interactively before scrolling down to inspect the answers.",
    },
    {
      question: `What was the Spangram in yesterday's Strands answer (#${puzzle.id})?`,
      answer: `In yesterday's Strands answer for ${formattedDate}, the Spangram was "${puzzle.spangram}" (${puzzle.spangram.length} letters). It ${dir.description}, starting at ${spangramStart}, and directly explains the daily clue "${puzzle.clue}".`,
    },
    {
      question: "How difficult was yesterday's Strands puzzle?",
      answer: `By our board heuristic (word count, average length, and Spangram span), yesterday's Strands answer (#${puzzle.id}) rated as ${difficulty.label}. The ${facts.count} category words ran from ${facts.shortest} to ${facts.longest} letters across the 48-letter grid.`,
    },
    {
      question: "Where can I check older Strands answers beyond yesterday?",
      answer:
        "Our free NYT Strands Archive at /strands-hint keeps hundreds of past puzzles organized by month. Every archive entry lets you replay the board interactively and review the complete Spangram, word coordinates, and breakdown.",
    },
    {
      question: "Why does checking yesterday's Strands answer help me improve?",
      answer:
        "Reviewing yesterday's Strands answer shows how the constructor turned a short prompt into edge-to-edge paths and corner shapes. Studying how the Spangram bisected the grid makes it much easier to recognize similar traps on future boards.",
    },
  ];

  const faqItems = [
    ...generateFAQ(puzzle)
      .slice(0, 3)
      .map((f) => ({ question: f.q, answer: f.a })),
    ...evergreenFaq,
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 grid-bg">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          { name: "Strands Archive", url: `${BASE_URL}/strands-hint` },
          {
            name: "Yesterday's Strands Answer",
            url: `${BASE_URL}/strands-hint-yesterday`,
          },
        ])}
      />
      <JsonLd data={faqPageSchema(faqItems)} />

      {/* Navigation */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/strands-hint" className="hover:text-primary transition-colors">
          Strands Archive
        </Link>
        <span>/</span>
        <span className="text-foreground">Yesterday&apos;s Strands Answer</span>
      </nav>

      {/* ── Light Header ───────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-sky-50/90 via-card to-card p-6 sm:p-8 mb-8 shadow-sm dark:from-slate-900/60 dark:via-card dark:to-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2 text-muted-foreground text-sm">
              <Calendar className="h-4 w-4 text-primary" />
              <span>
                {dayOfWeek}, {formattedDate}
              </span>
              <span className="mx-1">&middot;</span>
              <span className="font-semibold text-foreground">Puzzle #{puzzle.id}</span>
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
              Yesterday&apos;s Strands Answer — {shortDate} (Puzzle #{puzzle.id})
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground text-sm sm:text-base">
              Looking for <strong className="text-foreground">yesterday&apos;s Strands answer</strong>?
              Theme: <strong className="text-primary">&ldquo;{puzzle.clue}&rdquo;</strong> — replay the
              board free below or jump straight to the Spangram, complete word list, coordinates, and
              solved grid.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/strands-hint-today"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Today&apos;s Hints
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/strands-hint"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Full Archive
            </Link>
          </div>
        </div>
      </header>

      {/* ── 3-col stat cards ───────────────────────────────────────────────── */}
      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 text-center shadow-sm">
          <div className="font-heading text-3xl font-bold text-primary">
            #{puzzle.id}
          </div>
          <div className="mt-1 text-sm font-semibold text-foreground">
            Yesterday&apos;s Puzzle
          </div>
          <div className="mt-1 text-xs text-muted-foreground">{shortDate}</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center shadow-sm">
          <div className="font-heading text-3xl font-bold text-blue-500">
            {puzzle.themeWords.length}
          </div>
          <div className="mt-1 text-sm font-semibold text-foreground">
            Category Words
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {facts.shortest}–{facts.longest} letters each
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center shadow-sm">
          <div className="font-heading text-3xl font-bold text-amber-500">
            {puzzle.spangram.length}
          </div>
          <div className="mt-1 text-sm font-semibold text-foreground">
            Spangram Letters
          </div>
          <div className="mt-1 text-xs text-muted-foreground capitalize">
            Starts from {dir.startEdge} edge ({dir.orientation})
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* ── Main content ─────────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-8">
          {/* Replay Yesterday's Board Interactively */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Gamepad2 className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-xl font-bold text-foreground">
                Replay Yesterday&apos;s Board Before Viewing the Answer
              </h2>
            </div>
            <p className="text-center text-xs text-muted-foreground mb-5">
              Missed puzzle #{puzzle.id} on {shortDate}? Play it free right here, or scroll down for{" "}
              <strong className="text-foreground">yesterday&apos;s Strands answer</strong> in full.
            </p>
            <StrandsGrid puzzle={puzzle} interactive />
          </section>

          {/* Spangram */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:p-6 shadow-sm dark:border-amber-900/40 dark:bg-amber-950/20">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground mb-4">
              <span className="text-amber-500">★</span>
              Yesterday&apos;s Strands Answer: The Spangram
            </h2>
            <div className="flex flex-wrap items-center gap-4">
              <span className="rounded-xl bg-amber-400/20 px-6 py-3 font-heading text-2xl font-bold text-amber-700 dark:text-amber-400 tracking-widest border border-amber-300 dark:border-amber-800">
                {puzzle.spangram}
              </span>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>
                  <strong className="text-foreground">Length:</strong>{" "}
                  {puzzle.spangram.length} letters
                </p>
                <p>
                  <strong className="text-foreground">Starts at:</strong>{" "}
                  {spangramStart} ({dir.orientation})
                </p>
                <p>
                  <strong className="text-foreground">First / Last:</strong>{" "}
                  {puzzle.spangram[0]} → {puzzle.spangram[puzzle.spangram.length - 1]}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              In <strong className="text-foreground">yesterday&apos;s Strands answer</strong> for{" "}
              {formattedDate}, the Spangram{" "}
              <strong className="text-foreground">&ldquo;{puzzle.spangram}&rdquo;</strong>{" "}
              {dir.description}. Stretching edge to edge across the 6×8 grid, it directly unlocks
              the daily prompt{" "}
              <strong className="text-foreground">&ldquo;{puzzle.clue}&rdquo;</strong> and lights up
              in gold once traced.
            </p>
          </section>

          {/* All Category Words */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground mb-4">
              <span className="h-3 w-3 rounded-full bg-blue-500 inline-block" />
              All Words in Yesterday&apos;s Strands Answer ({puzzle.themeWords.length})
            </h2>
            <div className="flex flex-wrap gap-2 mb-5">
              {puzzle.themeWords.map((word) => (
                <span
                  key={word}
                  className="rounded-lg bg-blue-100 px-4 py-2 font-heading font-bold text-blue-800 tracking-wide dark:bg-blue-950/40 dark:text-blue-300"
                >
                  {word}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every one of these {puzzle.themeWords.length} answers ties back to the clue{" "}
              &ldquo;{puzzle.clue}&rdquo;. Combined with the {puzzle.spangram.length}-letter
              Spangram, <strong className="text-foreground">yesterday&apos;s Strands answer</strong>{" "}
              uses all {facts.totalLetters} tiles on the 6×8 letter grid with zero leftover letters.
            </p>
          </section>

          {/* Solved Grid */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground text-center mb-2">
              Solved Grid — Yesterday&apos;s Strands Answer (#{puzzle.id})
            </h2>
            <p className="text-center text-xs text-muted-foreground mb-5">
              Blue = category words &nbsp;|&nbsp; Gold = Spangram ({puzzle.spangram})
            </p>
            <StrandsGridStatic puzzle={puzzle} />
          </section>

          {/* Complete Word & Coordinate Breakdown Table */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground mb-3">
              Yesterday&apos;s Strands Answer: Complete Word &amp; Coordinate Table
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Every word from <strong className="text-foreground">yesterday&apos;s Strands answer</strong>{" "}
              (#{puzzle.id}, {shortDate}), sorted by length alongside its exact starting cell on the
              board:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="py-2.5 px-3 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                      Word
                    </th>
                    <th className="py-2.5 px-3 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                      Letters
                    </th>
                    <th className="py-2.5 px-3 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                      Type
                    </th>
                    <th className="py-2.5 px-3 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                      Starts At
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border/50 bg-amber-50/60 dark:bg-amber-950/15">
                    <td className="py-2.5 px-3 font-mono font-bold text-amber-700 dark:text-amber-400">
                      {puzzle.spangram}
                    </td>
                    <td className="py-2.5 px-3 text-foreground">
                      {puzzle.spangram.length}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                        Spangram
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground">
                      {spangramStart}
                    </td>
                  </tr>
                  {wordStats.map((stat, i) => (
                    <tr
                      key={stat.word}
                      className={`border-b border-border/50 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                    >
                      <td className="py-2.5 px-3 font-mono font-semibold text-blue-700 dark:text-blue-300">
                        {stat.word}
                      </td>
                      <td className="py-2.5 px-3 text-foreground">{stat.length}</td>
                      <td className="py-2.5 px-3">
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                          Board Word
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground">
                        {stat.startLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Theme & Board Walkthrough */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground mb-4">
              Theme Analysis &amp; Walkthrough for Yesterday&apos;s Strands Answer
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>{overview}</p>
              <p>
                Looking closely at <strong className="text-foreground">yesterday&apos;s Strands answer</strong>{" "}
                shows how the puzzle constructor balanced short entry points against longer winding
                paths. The {facts.count} category words averaged{" "}
                <strong className="text-foreground">{facts.avgLength} letters</strong>, spanning
                from {facts.shortest} to {facts.longest} letters.{" "}
                {facts.sharedFirstLetters.length
                  ? `Because multiple answers shared starting letters (${facts.sharedFirstLetters.join(", ")}), scanning by opening letter alone could mislead solvers who assumed each initial appeared only once.`
                  : `Every board word began with a unique opening letter (${facts.firstLetters.join(", ")}), making first-letter elimination unusually clean once a couple of words were locked in.`}
              </p>
              <p>
                Once solvers spotted the Spangram{" "}
                <strong className="text-foreground">{puzzle.spangram}</strong> starting at{" "}
                {spangramStart}, it sliced the 6×8 board into smaller isolated regions. That visual
                split is a hallmark of NYT Strands design and explains why reviewing{" "}
                <strong className="text-foreground">yesterday&apos;s Strands answer</strong> is one
                of the fastest ways to sharpen your edge-scanning instincts for tomorrow.
              </p>
            </div>
          </section>

          {/* Strategy Takeaways */}
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              Strategy Takeaways from Yesterday&apos;s Strands Answer
            </h2>
            <p className="text-muted-foreground text-sm mb-5">
              Practical lessons from puzzle #{puzzle.id} ({shortDate}) you can carry into future
              boards:
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Target,
                  color: "text-primary",
                  bg: "bg-primary/10",
                  title: "Decode the Prompt Beyond Literal Meaning",
                  body: `Yesterday's clue "${puzzle.clue}" pointed directly to "${puzzle.spangram}". Whenever a daily clue feels broad or playful, brainstorm idioms, double meanings, and verb/noun pivots before scanning.`,
                },
                {
                  icon: Trophy,
                  color: "text-amber-500",
                  bg: "bg-amber-500/10",
                  title: "Trace the Spangram Edge First",
                  body: `At ${puzzle.spangram.length} letters (${dir.orientation} from the ${dir.startEdge} edge), "${puzzle.spangram}" carved the board apart. Checking opposite borders early is consistently the fastest path to a clean solve.`,
                },
                {
                  icon: Lightbulb,
                  color: "text-blue-500",
                  bg: "bg-blue-500/10",
                  title: "Use Short Words to Unlock Corners",
                  body: `In yesterday's Strands answer, the shortest ${facts.shortest}-letter word acted as an easy foothold. Clearing small corner clusters first exposes the twists of the ${facts.longest}-letter anchor word.`,
                },
                {
                  icon: CheckCircle2,
                  color: "text-emerald-500",
                  bg: "bg-emerald-500/10",
                  title: "Leverage Zero-Waste Elimination",
                  body: "Every single tile in a 6×8 Strands grid belongs to exactly one answer. Reviewing yesterday's Strands answer grid shows how leftover letter islands naturally force the final word.",
                },
              ].map(({ icon: Icon, color, bg, title, body }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}>
                      <Icon className={`h-4 w-4 ${color}`} />
                    </div>
                    <h3 className="font-heading text-sm font-bold text-foreground">
                      {title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              ))}
            </div>

            {/* Per-board tactical notes */}
            <div className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <h3 className="font-heading text-base font-bold text-foreground mb-3">
                Board-Specific Solving Notes for Puzzle #{puzzle.id}
              </h3>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {strategyTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* How to Catch Up When You Miss a Day */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground mb-3">
              Missed a Day? How Yesterday&apos;s Strands Answer Archive Works
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                Unlike NYT Connections or Wordle recaps that only list static text, this{" "}
                <strong className="text-foreground">yesterday&apos;s Strands answer</strong> page
                updates automatically every day at midnight ET so you can both replay the previous
                board and inspect the full solution in one place.
              </p>
              <p>
                If you want to keep a personal streak going across missed days, open our{" "}
                <Link href="/strands-hint" className="font-medium text-primary hover:underline">
                  free playable Strands Archive
                </Link>
                . Your solved progress is saved locally in your browser, letting you work through
                hundreds of earlier boards alongside today&apos;s fresh puzzle and{" "}
                <strong className="text-foreground">yesterday&apos;s Strands answer</strong>{" "}
                whenever you have five spare minutes.
              </p>
            </div>
          </section>

          {/* FAQ */}
          <section>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
              Yesterday&apos;s Strands Answer — Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {faqItems.map((item) => (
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

          {/* CTA */}
          <section className="rounded-2xl bg-gradient-to-br from-primary to-primary/90 p-6 sm:p-8 text-center text-primary-foreground">
            <h2 className="font-heading text-2xl font-bold">
              Done Checking Yesterday&apos;s Strands Answer?
            </h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Jump straight into today&apos;s fresh NYT Strands hints and interactive board, or
              explore hundreds of free playable past puzzles.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/strands-hint-today"
                className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-primary transition-all hover:bg-white/90"
              >
                Today&apos;s Strands Hints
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

        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <aside className="w-full lg:w-64 shrink-0">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sticky top-24 space-y-4">
            <div>
              <h3 className="font-heading text-sm font-bold text-foreground mb-3">
                Recent Strands Answers
              </h3>
              <div className="space-y-1">
                {recentPuzzles
                  .filter((p) => p.printDate !== puzzle.printDate)
                  .slice(0, 6)
                  .map((p) => (
                    <Link
                      key={p.printDate}
                      href={`/strands-hint/${p.printDate}`}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-primary/5"
                    >
                      <span className="font-medium text-foreground truncate">
                        #{p.id} &mdash; {dayjs(p.printDate).format("MMM D")}
                      </span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                    </Link>
                  ))}
              </div>
              <div className="mt-3 pt-3 border-t border-border">
                <Link
                  href="/strands-hint"
                  className="block text-center text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  View All Archives →
                </Link>
              </div>
            </div>

            <div className="pt-3 border-t border-border">
              <h3 className="font-heading text-sm font-bold text-foreground mb-2">
                Quick Links
              </h3>
              <div className="space-y-1 text-sm">
                {[
                  { href: "/strands-hint-today", label: "Strands Hint Today" },
                  { href: "/how-to-play-strands", label: "How to Play Strands" },
                  { href: "/strands-statistics", label: "Strands Statistics" },
                  { href: "/strands-hint-faq", label: "Strands FAQ" },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                  >
                    <BookOpen className="h-3 w-3 shrink-0" />
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom nav */}
      <div className="mt-8 flex justify-between text-sm">
        <Link
          href="/strands-hint"
          className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Full Archive
        </Link>
        <Link
          href="/strands-hint-today"
          className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
        >
          Strands Hint Today
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
