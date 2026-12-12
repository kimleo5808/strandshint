import { BarChart } from "@/components/charts/BarChart";
import { HeatMap } from "@/components/charts/HeatMap";
import { StatCard } from "@/components/charts/StatCard";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { getAllPuzzlesRaw, getPuzzleCount } from "@/lib/strands-data";
import { computeStrandsStats } from "@/lib/strands-stats";
import { breadcrumbSchema, datasetSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import dayjs from "dayjs";
import { BarChart2, Calendar, Link2, Trophy } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

const FAQ_ITEMS = [
  {
    question: "How many puzzles are included in these NYT Strands statistics?",
    answer:
      "You can see the exact current total at the top of this Strands statistics dashboard — it recalculates automatically every time a new daily NYT Strands puzzle publishes at midnight Eastern Time.",
  },
  {
    question: "What do Strands statistics say about average word count per puzzle?",
    answer:
      "Across our live Strands statistics, most boards contain 6 to 8 category words plus one Spangram. Because every grid has exactly 48 cells, puzzles with more category words naturally feature shorter individual answers.",
  },
  {
    question: "What is the longest Spangram recorded in Strands statistics?",
    answer:
      "The record holder is listed in the Notable Records section above alongside its exact puzzle number and date. Because every Spangram must connect two opposite sides of the 6×8 board, Spangram lengths cluster tightly around the average shown in our Strands statistics.",
  },
  {
    question: "Which letters appear most often in NYT Strands statistics?",
    answer:
      "Our letter frequency heatmap shows every letter from A to Z across all archived puzzles. Just as in wider English word games, E, A, I, S, T, R, and N dominate the Strands statistics, while Q, X, Z, and J are rare anchor letters worth scanning first.",
  },
  {
    question: "Can Strands statistics help me solve daily boards faster?",
    answer:
      "Yes. Knowing the typical Spangram length, the most common word lengths (5 to 7 letters), and the rarest consonants in Strands statistics helps you spot edge-to-edge paths and corner words much faster without relying on hints.",
  },
  {
    question: "How often are these NYT Strands statistics updated?",
    answer:
      "Every chart, heatmap, and record card on this Strands statistics page updates automatically from our live puzzle dataset shortly after each midnight ET release.",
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
  const count = await getPuzzleCount();
  const year = new Date().getUTCFullYear();

  return constructMetadata({
    page: "StrandsStatistics",
    title: `NYT Strands Statistics (${year}): ${count}+ Puzzles Data`,
    description: `Live data from ${count}+ NYT Strands puzzles: average word counts, longest & shortest Spangrams, A–Z letter frequency heatmap, and monthly records.`,
    keywords: [
      "strands statistics",
      "nyt strands statistics",
      "strands puzzle statistics",
      "nyt strands data",
      "strands letter frequency",
      "strands spangram stats",
      "nyt strands trends",
    ],
    locale: locale as Locale,
    path: `/strands-statistics`,
    canonicalUrl: `/strands-statistics`,
  });
}

export default async function StrandsStatisticsPage({
  params,
}: {
  params: Params;
}) {
  await params;
  const puzzles = await getAllPuzzlesRaw();
  const stats = computeStrandsStats(puzzles);

  const firstDate = puzzles[0]
    ? dayjs(puzzles[0].printDate).format("MMMM D, YYYY")
    : "N/A";
  const lastDate = puzzles[puzzles.length - 1]
    ? dayjs(puzzles[puzzles.length - 1].printDate).format("MMMM D, YYYY")
    : "N/A";

  // For bar charts: last 12 months only to keep it readable
  const recentMonths = stats.monthlyPuzzleCounts.slice(-12);

  // Format month label
  const fmtMonth = (m: string) => dayjs(m + "-01").format("MMM 'YY");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          {
            name: "Strands Statistics",
            url: `${BASE_URL}/strands-statistics`,
          },
        ])}
      />
      <JsonLd
        data={datasetSchema({
          name: "NYT Strands Daily Puzzle Statistics",
          description: `Live statistical analysis of ${stats.totalPuzzles} archived NYT Strands puzzles, covering word counts, Spangram lengths, letter frequencies, and notable records.`,
          url: `${BASE_URL}/strands-statistics`,
          dateModified: puzzles[puzzles.length - 1]?.printDate,
          temporalCoverage:
            puzzles[0]?.printDate && puzzles[puzzles.length - 1]?.printDate
              ? `${puzzles[0].printDate}/${puzzles[puzzles.length - 1].printDate}`
              : undefined,
        })}
      />
      <JsonLd data={faqPageSchema(FAQ_ITEMS)} />

      {/* ── Light Header ───────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-sky-50/90 via-card to-card p-6 sm:p-8 mb-8 shadow-sm dark:from-slate-900/60 dark:via-card dark:to-card">
        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BarChart2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-primary">
              Live Data Analysis
            </span>
            <h1 className="mt-1 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              NYT Strands Statistics &amp; Puzzle Trends
            </h1>
            <p className="mt-2 text-muted-foreground text-sm sm:text-base max-w-2xl">
              Live Strands statistics computed from{" "}
              {stats.totalPuzzles.toLocaleString()} real puzzles ({firstDate} through {lastDate}) —
              including Spangram lengths, letter frequency heatmaps, records, and monthly trends.
            </p>
          </div>
        </div>
      </header>

      {/* ── Key Takeaways (GEO / Quick Summary) ───────────────────────────── */}
      <section className="mb-8 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
        <h2 className="font-heading text-base font-bold text-foreground mb-2">
          Key Findings ({stats.totalPuzzles.toLocaleString()} Puzzles, Updated {lastDate})
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Across {stats.totalPuzzles.toLocaleString()} NYT Strands puzzles ({firstDate} – {lastDate}),
          each 6×8 board averages <span className="font-semibold text-foreground">{stats.avgThemeWords} theme words</span>{" "}
          (mean length {stats.avgThemeWordLength} letters) plus one{" "}
          <span className="font-semibold text-foreground">{stats.avgSpangramLength}-letter Spangram</span>{" "}
          (ranging from {stats.spangramStats.min} to {stats.spangramStats.max} letters, most often
          starting with &ldquo;{stats.spangramStats.mostCommonStartLetter}&rdquo;). Every grid fills all
          48 tiles with zero overlap.
        </p>
      </section>

      {/* ── At a Glance ────────────────────────────────────────────────────── */}
      <section className="mb-10">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
          Strands Statistics at a Glance
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Puzzles"
            value={stats.totalPuzzles.toLocaleString()}
            subtext={`${firstDate} – present`}
            accent="blue"
          />
          <StatCard
            label="Avg Theme Words"
            value={stats.avgThemeWords}
            subtext="per puzzle (excl. Spangram)"
            accent="emerald"
          />
          <StatCard
            label="Avg Spangram Length"
            value={stats.avgSpangramLength}
            subtext="letters (spans full board)"
            accent="amber"
          />
          <StatCard
            label="Avg Theme Word Length"
            value={stats.avgThemeWordLength}
            subtext="letters per theme word"
            accent="purple"
          />
        </div>
      </section>

      {/* ── Monthly Puzzle Count ───────────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Puzzles Published Per Month
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          Last 12 months — one puzzle is published every day.
        </p>
        <BarChart
          items={recentMonths.map((m) => ({
            label: fmtMonth(m.month),
            value: m.count,
          }))}
          color="blue"
        />
        <p className="mt-4 text-xs text-muted-foreground">
          Months with fewer than 30 puzzles typically indicate the game
          launched or data collection started mid-month.
        </p>
      </section>

      {/* ── Theme Word Length Distribution ─────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Theme Word Length Distribution
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          How many theme words exist at each letter count, across all{" "}
          {stats.totalPuzzles.toLocaleString()} puzzles.
        </p>
        <BarChart
          items={stats.themeWordLengthDist.map((d) => ({
            label: `${d.length} letters`,
            value: d.count,
          }))}
          color="emerald"
        />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Length", "Word Count", "% of Total"].map((h) => (
                  <th
                    key={h}
                    className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.themeWordLengthDist.map((d, i) => (
                <tr
                  key={d.length}
                  className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                >
                  <td className="py-2 pr-4 font-semibold text-foreground">
                    {d.length} letters
                  </td>
                  <td className="py-2 pr-4 text-foreground">
                    {d.count.toLocaleString()}
                  </td>
                  <td className="py-2 text-muted-foreground">{d.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Spangram Statistics ────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-4">
          Spangram Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-3 mb-5">
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-4 text-center">
            <div className="font-heading text-3xl font-bold text-amber-600">
              {stats.spangramStats.min}
            </div>
            <div className="text-sm font-medium text-foreground mt-1">
              Shortest Spangram
            </div>
            <div className="text-xs text-muted-foreground">letters</div>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-4 text-center">
            <div className="font-heading text-3xl font-bold text-amber-600">
              {stats.spangramStats.avg}
            </div>
            <div className="text-sm font-medium text-foreground mt-1">
              Average Spangram
            </div>
            <div className="text-xs text-muted-foreground">letters</div>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-4 text-center">
            <div className="font-heading text-3xl font-bold text-amber-600">
              {stats.spangramStats.max}
            </div>
            <div className="text-sm font-medium text-foreground mt-1">
              Longest Spangram
            </div>
            <div className="text-xs text-muted-foreground">letters</div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The Spangram must span the entire 6×8 grid from one side to the
          opposite side, so its minimum length is constrained by the board
          geometry. The most common starting letter for Spangrams is{" "}
          <strong className="text-foreground">
            &ldquo;{stats.spangramStats.mostCommonStartLetter}&rdquo;
          </strong>
          , likely reflecting both common English word patterns and the
          editors&apos; word selection preferences.
        </p>
      </section>

      {/* ── Letter Frequency Heatmap ───────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Letter Frequency in Theme Words
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          Darker cells = letter appears more often across all theme words.
          Hover a cell to see the exact count.
        </p>
        <HeatMap
          cells={stats.letterFrequency.map((f) => ({
            label: f.letter,
            value: f.count,
          }))}
          color="blue"
        />
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
          As in standard English, <strong className="text-foreground">E, A, I, O</strong>{" "}
          dominate. Common consonants{" "}
          <strong className="text-foreground">S, T, R, N, L</strong> follow
          closely. Rare letters like{" "}
          <strong className="text-foreground">Q, X, Z</strong> appear
          infrequently, though puzzle editors occasionally feature them to
          create memorable Spangrams.
        </p>
      </section>

      {/* ── Theme Words Per Puzzle ─────────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-4">
          Theme Words Per Puzzle
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          How often does a puzzle have exactly 5, 6, 7, 8+ theme words?
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {["Theme Words", "# of Puzzles", "Percentage"].map((h) => (
                  <th
                    key={h}
                    className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.themeWordsPerPuzzleDist.map((d, i) => (
                <tr
                  key={d.count}
                  className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                >
                  <td className="py-2.5 pr-4 font-semibold text-foreground">
                    {d.count} words
                  </td>
                  <td className="py-2.5 pr-4 text-foreground">
                    {d.puzzles.toLocaleString()}
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 max-w-24 rounded-full bg-muted/40 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${d.pct}%` }}
                        />
                      </div>
                      <span className="text-muted-foreground">{d.pct}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
          The puzzle editors balance word count against word length to keep
          every cell on the 48-letter grid occupied. More theme words generally
          means shorter individual words; fewer theme words means longer,
          harder-to-find words.
        </p>
      </section>

      {/* ── Notable Records ────────────────────────────────────────────────── */}
      <section className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
          Notable Records
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          The most extreme puzzles in the entire archive:
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Trophy,
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              label: "Longest Spangram",
              value: String(stats.records.longestSpangram.value),
              meta: `Puzzle #${stats.records.longestSpangram.puzzle.id} · ${dayjs(stats.records.longestSpangram.puzzle.printDate).format("MMM D, YYYY")}`,
              href: `/strands-hint/${stats.records.longestSpangram.puzzle.printDate}`,
            },
            {
              icon: Trophy,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
              label: "Shortest Spangram",
              value: String(stats.records.shortestSpangram.value),
              meta: `Puzzle #${stats.records.shortestSpangram.puzzle.id} · ${dayjs(stats.records.shortestSpangram.puzzle.printDate).format("MMM D, YYYY")}`,
              href: `/strands-hint/${stats.records.shortestSpangram.puzzle.printDate}`,
            },
            {
              icon: Trophy,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              label: "Most Theme Words",
              value: `${stats.records.mostThemeWords.value} words`,
              meta: `Puzzle #${stats.records.mostThemeWords.puzzle.id} · "${stats.records.mostThemeWords.puzzle.clue}"`,
              href: `/strands-hint/${stats.records.mostThemeWords.puzzle.printDate}`,
            },
            {
              icon: Trophy,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
              label: "Fewest Theme Words",
              value: `${stats.records.fewestThemeWords.value} words`,
              meta: `Puzzle #${stats.records.fewestThemeWords.puzzle.id} · "${stats.records.fewestThemeWords.puzzle.clue}"`,
              href: `/strands-hint/${stats.records.fewestThemeWords.puzzle.printDate}`,
            },
            {
              icon: Trophy,
              color: "text-rose-500",
              bg: "bg-rose-500/10",
              label: "Longest Theme Word",
              value: String(stats.records.longestThemeWord.value),
              meta: `Puzzle #${stats.records.longestThemeWord.puzzle.id} · ${dayjs(stats.records.longestThemeWord.puzzle.printDate).format("MMM D, YYYY")}`,
              href: `/strands-hint/${stats.records.longestThemeWord.puzzle.printDate}`,
            },
            {
              icon: Trophy,
              color: "text-sky-500",
              bg: "bg-sky-500/10",
              label: "Shortest Theme Word",
              value: String(stats.records.shortestThemeWord.value),
              meta: `Puzzle #${stats.records.shortestThemeWord.puzzle.id} · ${dayjs(stats.records.shortestThemeWord.puzzle.printDate).format("MMM D, YYYY")}`,
              href: `/strands-hint/${stats.records.shortestThemeWord.puzzle.printDate}`,
            },
          ].map(({ icon: Icon, color, bg, label, value, meta, href }) => (
            <Link
              key={label}
              href={href}
              className="group rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${bg}`}
                >
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {label}
                </span>
              </div>
              <div className="font-heading text-xl font-bold text-foreground group-hover:text-primary transition-colors truncate">
                {value}
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Link2 className="h-3 w-3 shrink-0" />
                <span className="truncate">{meta}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Monthly Trends Table ───────────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">
          Monthly Trends
        </h2>
        <p className="text-sm text-muted-foreground mb-5">
          Puzzle count per month across the full archive. Scroll horizontally on
          mobile.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                  Month
                </th>
                <th className="py-2 pr-4 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                  Puzzles
                </th>
                <th className="py-2 text-left font-heading text-xs uppercase tracking-wide text-muted-foreground">
                  Volume
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.monthlyPuzzleCounts
                .slice()
                .reverse()
                .map((m, i) => (
                  <tr
                    key={m.month}
                    className={`border-b border-border/40 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                  >
                    <td className="py-2 pr-4 font-medium text-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        {dayjs(m.month + "-01").format("MMMM YYYY")}
                      </div>
                    </td>
                    <td className="py-2 pr-4 text-foreground font-semibold">
                      {m.count}
                    </td>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 rounded-full bg-muted/40 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{ width: `${Math.round((m.count / 31) * 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {m.count}/31
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Practical Insights From Strands Statistics ─────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">
          How to Use Strands Statistics to Solve Daily Boards Faster
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Tracking long-term Strands statistics is
            more than trivia — it exposes structural constraints built into every 6×8 NYT grid.
            Because each board holds exactly 48 cells and wastes zero letters, the relationship
            between Spangram length ({stats.avgSpangramLength} letters on average) and category word
            count ({stats.avgThemeWords} words on average) gives you an immediate blueprint the
            moment you open a new puzzle.
          </p>
          <p>
            First, use Spangram Strands statistics to
            judge whether you are hunting one word or a two-word phrase. When you spot a long
            border-to-border path over 10 letters, our{" "}
            Strands statistics confirm it is very
            likely a compound phrase written without spaces. Conversely, shorter 6- to 8-letter
            Spangrams almost always run horizontally across the 6-column width rather than vertically
            down all 8 rows.
          </p>
          <p>
            Second, apply the letter frequency{" "}
            Strands statistics heatmap directly to
            stubborn corners. High-frequency tiles like E, S, R, T, and A form dozens of false paths
            and plurals, whereas rare letters near the bottom of the{" "}
            Strands statistics table (Q, X, Z, J, V, K)
            severely restrict valid neighbor combinations. Scanning rare letters first consistently
            breaks open the hardest section of a board.
          </p>
          <p>
            Third, combine word-length{" "}
            Strands statistics with elimination. Since
            average answers cluster around {stats.avgThemeWordLength} letters, finding one unusually
            long 9- or 10-letter word early tells you the remaining white pockets are mostly compact
            4- to 6-letter entries. Pair these{" "}
            Strands statistics with hands-on practice
            in our{" "}
            <Link href="/strands-hint" className="font-medium text-primary hover:underline">
              free playable Strands Archive
            </Link>{" "}
            to turn raw numbers into faster daily solves.
          </p>
          <p>
            Fourth, watch how monthly averages shift across seasons. Editorial themes around major
            holidays or pop-culture events frequently introduce proper nouns, hyphen-free compound
            words, and playful idioms that push average answer lengths slightly higher than usual.
            Checking our monthly table alongside the letter frequency heatmap lets regular solvers
            spot those subtle constructor shifts early and adapt their opening scan accordingly.
          </p>
        </div>
      </section>

      {/* ── How Stats Are Computed ────────────────────────────────────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm mb-8">
        <h2 className="font-heading text-xl font-bold text-foreground mb-3">
          About Our Strands Statistics Methodology
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            All Strands statistics on this page are
            computed directly from our live puzzle dataset covering {stats.totalPuzzles} archived
            NYT Strands boards ({firstDate} to {lastDate}). Every metric refreshes automatically
            shortly after midnight Eastern Time when the new daily puzzle enters the archive.
          </p>
          <p>
            <strong className="text-foreground">Category word metrics</strong> measure every
            regular board answer while keeping the Spangram in its own dedicated{" "}
            Strands statistics series. Separating the
            Spangram prevents edge-to-edge compound phrases from skewing the average length of
            standard answers.
          </p>
          <p>
            <strong className="text-foreground">Letter frequency calculations</strong> count every
            character occurrence across all archived category words — so repeated letters inside a
            word are counted each time they appear on the physical 6×8 grid. These{" "}
            Strands statistics therefore reflect true
            on-board tile probability rather than dictionary-only letter rates.
          </p>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────────────── */}
      <section className="mb-8">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-5">
          Strands Statistics — Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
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

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="rounded-2xl bg-gradient-to-br from-primary to-primary/90 p-6 sm:p-8 text-center text-primary-foreground">
        <h2 className="font-heading text-2xl font-bold">
          Ready to Put These Strands Statistics to Work?
        </h2>
        <p className="mt-2 text-sm text-primary-foreground/80">
          Apply what you learned from our Strands statistics on today&apos;s interactive board — or
          practice across hundreds of free past puzzles.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/strands-hint-today"
            className="rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-primary transition-all hover:bg-white/90"
          >
            Today&apos;s Puzzle
          </Link>
          <Link
            href="/strands-hint"
            className="rounded-xl border-2 border-white/30 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10"
          >
            Browse Archive
          </Link>
        </div>
      </section>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
