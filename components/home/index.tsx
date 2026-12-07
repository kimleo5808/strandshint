import { StrandsGrid } from "@/components/strands/StrandsGrid";
import { StrandsHintLadder } from "@/components/strands/StrandsHintLadder";
import { CountdownTimer } from "@/components/strands/CountdownTimer";
import { GUIDES } from "@/data/guides";
import { LETTER_GAMES } from "@/data/letter-games";
import { Locale } from "@/i18n/routing";
import {
  getLatestPuzzle,
  getPuzzleCount,
  getRecentPuzzles,
  getYesterdayPuzzle,
} from "@/lib/strands-data";
import { getDifficulty } from "@/lib/strands-hints";
import { getLatestConnections } from "@/lib/connections-data";
import { getLatestWordle } from "@/lib/wordle-hints-data";
import dayjs from "dayjs";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Gamepad2,
  Grid3X3,
  Lightbulb,
  Map,
  Puzzle,
  Search,
  Shield,
  Sparkles,
  Layers,
  Type,
  Shuffle,
} from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

const FEATURE_ICONS = [Lightbulb, Grid3X3, Clock, Puzzle, Shield, Sparkles];
type HomeComponentProps = { locale: Locale };

function FaqAccordionItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group rounded-xl border border-border bg-card transition-colors open:bg-primary/5">
      <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
        <h3 className="text-[0.95rem] leading-snug">{question}</h3>
        <ChevronDown className="h-4 w-4 shrink-0 text-primary/60 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-5 pb-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {answer}
        </p>
      </div>
    </details>
  );
}

export default async function HomeComponent({ locale }: HomeComponentProps) {
  const t = await getTranslations({ locale, namespace: "HomePage" });
  const [
    latestPuzzle,
    totalCount,
    recentPuzzles,
    latestConnections,
    latestWordle,
    yesterdayPuzzle,
  ] = await Promise.all([
    getLatestPuzzle(),
    getPuzzleCount(),
    getRecentPuzzles(9),
    getLatestConnections(),
    getLatestWordle(),
    getYesterdayPuzzle(),
  ]);

  const todayDate = latestPuzzle
    ? dayjs(latestPuzzle.printDate).format("MMMM D, YYYY")
    : "";
  const difficulty = latestPuzzle ? getDifficulty(latestPuzzle) : null;

  return (
    <div className="w-full grid-bg">
      {/* Above-the-fold Hero + Today's Playable Puzzle & Progressive Hints */}
      <section className="border-b border-border/60 bg-gradient-to-b from-sky-50/80 via-background to-background pt-6 pb-10 sm:pt-8 sm:pb-12 dark:from-slate-900/60 dark:via-background dark:to-background">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          {/* Compact header bar */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="text-center sm:text-left">
              {latestPuzzle && (
                <div className="inline-flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-muted-foreground mb-2">
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                    Puzzle #{latestPuzzle.id}
                  </span>
                  <span>{todayDate}</span>
                  {difficulty && (
                    <>
                      <span className="text-border">&middot;</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          difficulty.level === 1
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                            : difficulty.level === 2
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                              : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {difficulty.label}
                      </span>
                    </>
                  )}
                </div>
              )}

              <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl lg:text-4xl tracking-tight">
                {t("hero.title")}
              </h1>

              {latestPuzzle ? (
                <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">
                  Today&apos;s Theme:{" "}
                  <span className="font-bold text-primary">
                    &ldquo;{latestPuzzle.clue}&rdquo;
                  </span>
                  <span className="mx-2 text-border">&middot;</span>
                  <span>
                    {latestPuzzle.themeWords.length} theme words + 1 Spangram
                  </span>
                </p>
              ) : (
                <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">
                  {t("hero.subtitle")}
                </p>
              )}
            </div>

            <div className="flex justify-center sm:justify-end shrink-0">
              <Link
                href="/strands-hint"
                className="group inline-flex items-center gap-2 rounded-xl bg-cta px-5 py-2.5 text-xs sm:text-sm font-bold text-cta-foreground shadow-md shadow-cta/20 transition-all hover:bg-cta/90"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                {t("hero.ctaArchive")} ({totalCount}+)
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Two-column equal-height interactive workspace */}
          {latestPuzzle && (
            <div className="mt-6 grid gap-6 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                <StrandsGrid puzzle={latestPuzzle} interactive />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                <StrandsHintLadder puzzle={latestPuzzle} variant="compact" />

                <div className="mt-6 pt-4 border-t border-border flex flex-col gap-2">
                  <Link
                    href="/strands-hint-today"
                    className="inline-flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-primary/10"
                  >
                    <span>Full breakdown, strategy tips &amp; FAQ for #{latestPuzzle.id}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                  {yesterdayPuzzle && (
                    <Link
                      href={`/strands-hint/${yesterdayPuzzle.printDate}`}
                      className="inline-flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                    >
                      <span>Missed yesterday? Play puzzle #{yesterdayPuzzle.id} free</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Countdown Timer */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-heading text-lg font-bold text-foreground">
            {t("hero.countdown")}
          </h2>
          <div className="mt-5">
            <CountdownTimer />
          </div>
        </div>
      </section>

      {/* Recent Puzzles Grid */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Recent NYT Strands Hints &amp; Playable Archive
            </h2>
            <Link
              href="/strands-hint"
              className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              {t("recentPuzzles.viewAll")}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentPuzzles.map((puzzle) => (
              <Link
                key={puzzle.printDate}
                href={`/strands-hint/${puzzle.printDate}`}
                className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-block rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    Puzzle #{puzzle.id}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {dayjs(puzzle.printDate).format("MMM D, YYYY")}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-bold text-foreground line-clamp-1">
                  &ldquo;{puzzle.clue}&rdquo;
                </h3>
                <div className="mt-2 space-y-1">
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-strands-spangram" />
                    <span className="truncate">Spangram: {puzzle.spangram.length} letters</span>
                  </p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-strands-theme" />
                    <span>{puzzle.themeWords.length} board words</span>
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-medium text-primary">
                  Play &amp; Strands Hints
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NYT Connections & Wordle — Game Teasers */}
      <section className="py-12 bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-4 py-1.5 text-sm font-medium text-purple-700 mb-4">
              <Layers className="h-4 w-4" />
              More Daily Puzzles
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              NYT Connections &amp; Wordle Hints
            </h2>
            <p className="mt-2 text-muted-foreground">
              Progressive hints for all three major NYT word puzzles — updated every day
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Connections Card */}
            <div className="rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                  <Grid3X3 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold">NYT Connections</h3>
                  <p className="text-purple-200 text-xs">16 words · 4 groups · daily</p>
                </div>
              </div>

              {latestConnections ? (
                <div className="mb-4 space-y-1.5">
                  {[...latestConnections.categories]
                    .sort((a, b) => a.difficulty - b.difficulty)
                    .slice(0, 2)
                    .map((cat) => {
                      const colors = ['bg-yellow-400 text-yellow-900', 'bg-green-500 text-white']
                      return (
                        <div key={cat.difficulty} className={`rounded-lg px-3 py-2 ${colors[cat.difficulty]}`}>
                          <p className="text-xs font-bold">{cat.title}</p>
                        </div>
                      )
                    })}
                  <p className="text-purple-200 text-xs text-center mt-1">
                    Puzzle #{latestConnections.id} · {dayjs(latestConnections.printDate).format('MMM D')} · 2 more categories hidden
                  </p>
                </div>
              ) : (
                <p className="text-purple-200 text-sm mb-4">
                  Sort 16 words into 4 groups — Yellow (easy) to Purple (hard). Progressive hints available for all four categories.
                </p>
              )}

              <Link
                href="/connections-hint-today"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-purple-700 hover:bg-purple-50 transition-colors"
              >
                Today&apos;s Connections Hints
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Wordle Card */}
            <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                  <Type className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold">NYT Wordle</h3>
                  <p className="text-emerald-200 text-xs">5-letter word · 6 guesses · daily</p>
                </div>
              </div>

              {latestWordle ? (
                <div className="mb-4">
                  <div className="flex gap-2 justify-center mb-2">
                    {latestWordle.answer.split('').map((_, i) => (
                      <div key={i} className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20 text-xl font-bold text-white border-2 border-white/30">
                        ?
                      </div>
                    ))}
                  </div>
                  <p className="text-emerald-200 text-xs text-center">
                    Puzzle #{latestWordle.id} · {dayjs(latestWordle.printDate).format('MMM D')} · Answer hidden
                  </p>
                </div>
              ) : (
                <p className="text-emerald-200 text-sm mb-4">
                  Get 5 progressive hints for today&apos;s Wordle answer — from letter count to full reveal. Never get stuck again.
                </p>
              )}

              <Link
                href="/wordle-hint-today"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                Today&apos;s Wordle Hints
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Word Tools Section */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-700 mb-4">
              <Search className="h-4 w-4" />
              Word Tools
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Free Word Game Tools
            </h2>
            <p className="mt-2 text-muted-foreground">
              Powerful word-finding tools to help you solve any word puzzle
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                title: 'Word Finder',
                desc: 'Find words by length, known letters, position, and pattern. Perfect for Wordle, Strands, Scrabble, and crosswords.',
                href: '/word-finder',
                icon: Search,
                color: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
                badge: 'bg-indigo-600 text-white',
                iconBg: 'bg-indigo-100 text-indigo-600',
              },
              {
                title: 'Anagram Solver',
                desc: 'Enter any letters to find every valid word they can form — grouped by length. Ideal for Scrabble and word puzzles.',
                href: '/anagram-solver',
                icon: Shuffle,
                color: 'bg-amber-50 border-amber-200 hover:border-amber-400',
                badge: 'bg-amber-500 text-white',
                iconBg: 'bg-amber-100 text-amber-600',
              },
              {
                title: 'Wordle Solver',
                desc: "Enter your guesses with color feedback and get ranked word suggestions. Includes top starting words and strategy guide.",
                href: '/wordle-solver',
                icon: Type,
                color: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
                badge: 'bg-emerald-600 text-white',
                iconBg: 'bg-emerald-100 text-emerald-600',
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`group rounded-xl border-2 bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${tool.color}`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tool.iconBg} transition-transform group-hover:scale-110 mb-3`}>
                  <tool.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-base font-bold text-foreground mb-1.5">
                  {tool.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground mb-3">
                  {tool.desc}
                </p>
                <span className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold ${tool.badge}`}>
                  Try Free
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What is NYT Strands? */}
      <section className="py-12 bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            What is NYT Strands?
          </h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            NYT Strands is a daily word puzzle where you uncover hidden answers inside a 6x8 letter grid by linking neighboring tiles horizontally, vertically, or diagonally. Each board features a daily clue, several related words, and one Spangram stretching across opposite edges — and our daily Strands hints help whenever a board gets tricky.
          </p>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <div className="flex flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Grid3X3 className="h-7 w-7" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-foreground">6x8 Letter Grid</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Trace words by connecting neighboring letters across the board.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Puzzle className="h-7 w-7" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-foreground">Hidden Board Words</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Every answer ties back to the daily clue and Spangram.
              </p>
            </div>
            <div className="flex flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-foreground">Daily Strands Hints</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                A new puzzle drops at midnight ET with fresh clues ready right away.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-heading text-2xl font-bold text-foreground sm:text-3xl">
            How Our NYT Strands Hints Work
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => {
              const Icon = FEATURE_ICONS[index];
              return (
                <div
                  key={index}
                  className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-foreground">
                    {t(`features.${index}.title`)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {t(`features.${index}.description`)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ - 2 column */}
      <section className="py-12 bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center">
            {t("faq.title")}
          </h2>
          <p className="mt-2 text-center text-muted-foreground">
            {t("faq.description")}
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
              <FaqAccordionItem
                key={index}
                question={t(`faqItems.${index}.question`)}
                answer={t(`faqItems.${index}.answer`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Word Games Grid */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Gamepad2 className="h-4 w-4" />
              Word Games
            </div>
            <h2 className="mt-4 font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Free Word Games — Practice Your Skills
            </h2>
            <p className="mt-2 text-muted-foreground">
              Challenge yourself with word puzzles from 4 to 11 letters
            </p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {LETTER_GAMES.map((g) => (
              <Link
                key={g.slug}
                href={`/${g.slug}`}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 text-center transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="font-heading text-3xl font-bold text-primary transition-transform group-hover:scale-110">
                  {g.wordLength}
                </div>
                <h3 className="mt-1 text-sm font-bold text-foreground">
                  {g.wordLength} Letter Words
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {g.wordLength <= 5
                    ? g.wordLength === 4
                      ? "Quick and easy"
                      : "Classic Wordle"
                    : g.wordLength <= 7
                      ? "Advanced challenge"
                      : g.wordLength <= 9
                        ? "Expert level"
                        : "Ultimate difficulty"}
                </p>
                <div className="mt-2 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Play Now →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Guides Promotion */}
      <section className="py-12 bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Map className="h-4 w-4" />
              Strategy Guides
            </div>
            <h2 className="mt-4 font-heading text-2xl font-bold text-foreground sm:text-3xl">
              Master Strands with Expert Guides
            </h2>
            <p className="mt-2 text-muted-foreground">
              Take your puzzle-solving skills to the next level with our comprehensive strategy guides
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-lg transition-transform group-hover:scale-110">
                    {guide.icon}
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-foreground">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {guide.description}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                    Read Guide
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
            ))}
          </div>
          <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-center text-sm text-muted-foreground">
            <strong className="text-foreground">Pro Tip:</strong>{" "}
            Start with the{" "}
            <Link href="/guides/beginner-guide" className="font-medium text-primary hover:text-primary/80">
              Beginner&apos;s Guide
            </Link>{" "}
            if you&apos;re new, or jump to{" "}
            <Link href="/guides/strategy-tips" className="font-medium text-primary hover:text-primary/80">
              Strategy Tips
            </Link>{" "}
            to improve your current approach!
          </div>
        </div>
      </section>

      {/* Long-form SEO Article */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            NYT Strands Hints: Complete Guide &amp; Today&apos;s Answers
          </h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Welcome to your daily home for <strong className="text-foreground">Strands hints</strong> and free playable archives. Whether you need a quick <strong className="text-foreground">Strands hint</strong> for today&apos;s board or want to sharpen your solving habits with our step-by-step <strong className="text-foreground">NYT Strands hints</strong>, everything you need is right here.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            What Are Strands Hints?
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Good <strong className="text-foreground">Strands hints</strong> give you just enough direction to unlock the 6x8 grid without ruining the fun of the solve. Because the daily clue often hides wordplay, progressive <strong className="text-foreground">NYT Strands hints</strong> help players bridge the gap between a vague prompt and the hidden answers on the board.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Our progressive ladder moves smoothly from Spangram length and direction to opening letters, full word lists, and the solved board. Using tiered <strong className="text-foreground">Strands hints</strong> lets you stop as soon as the puzzle clicks.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            How to Use NYT Strands Hints Effectively
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Every tier serves a distinct stage of your solve. Before opening full answers, follow this quick sequence with today&apos;s <strong className="text-foreground">Strands hint today</strong> checklist:
          </p>
          <ul className="mt-3 space-y-2">
            {[
              ["Read the daily clue first:", "Notice puns, idioms, or question marks that point toward the hidden category."],
              ["Check Spangram direction:", "Step 1 reveals how long the Spangram is and which edge it starts from."],
              ["Sweep short 4–5 letter words:", "Spotting one or two smaller answers opens clean space around trickier corners."],
              ["Use opening-letter clues:", "If one section refuses to budge, reveal only the starting letters before viewing full answers."],
            ].map(([title, desc]) => (
              <li key={title} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span><strong className="text-foreground">{title}</strong> {desc}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            NYT Strands Hints: Advanced Solving Strategies
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Combining <strong className="text-foreground">NYT Strands hints</strong> with spatial scanning turns tough grids into reliable solves. Experienced players look at letter clusters and board geometry alongside the daily clue.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Proven tactics to pair with daily <strong className="text-foreground">Strands hints</strong>:
          </p>
          <ul className="mt-3 space-y-2">
            {[
              ["Diagonal path scanning:", "Hidden words twist horizontally, vertically, and diagonally, often doubling back through corners."],
              ["Lateral clue reading:", "Short or quoted prompts almost always hide double meanings rather than literal definitions."],
              ["Process of elimination:", "Every tile belongs to exactly one answer — locking one area sharply narrows the remaining letters."],
              ["Edge-to-edge Spangram hunt:", "Because the Spangram touches opposite sides, confirming it splits the grid into smaller zones."],
            ].map(([title, desc]) => (
              <li key={title} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span><strong className="text-foreground">{title}</strong> {desc}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            Daily Puzzle Routine &amp; Strands Hint Today
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Looking up <strong className="text-foreground">Strands hint today</strong> works best as a structured nudge rather than an instant spoiler. Start with our spoiler-free Step 1 clue, test a few paths on the interactive board above, and only reveal deeper <strong className="text-foreground">Strands hints</strong> if you truly hit a wall.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Most players find that locking in the Spangram with one gentle <strong className="text-foreground">Strands hint</strong> reveals the entire category and makes every remaining word on the board fall into place.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            What Is the Spangram (Spanogram) in Strands?
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            The <strong className="text-foreground">Spangram</strong> (often searched as &ldquo;spanogram&rdquo;) is the centerpiece of every puzzle. Unlike regular board words, it stretches edge to edge — left to right, top to bottom, or diagonally across the grid.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Highlighted in gold once solved, the Spangram summarizes the exact category behind the daily clue. That is why our first <strong className="text-foreground">Strands hints</strong> always focus on the Spangram&apos;s length and starting edge.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            Strands Answers &amp; Free Past Archive
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Looking for <strong className="text-foreground">Strands answers</strong> from earlier dates? Our free playable archive holds every past NYT Strands board with full solutions, interactive drag-to-connect gameplay, and progressive <strong className="text-foreground">NYT Strands hints</strong> organized by month.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Replaying past boards with optional clues is one of the fastest ways to spot recurring constructor styles, tricky Spangram angles, and classic wordplay prompts.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            How Many Strands Hints Do You Get?
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            In the official game, in-game clues are earned rather than given outright. Every three valid non-theme words you trace fill the hint meter, unlocking one highlight on the grid for a remaining word.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            On StrandsHint, you get both: an interactive board with the built-in 3-word hint meter, plus six spoiler-safe <strong className="text-foreground">Strands hints</strong> tiers — from gentle Spangram nudges to letter reveals and full answers.
          </p>

          <h3 className="mt-8 font-heading text-lg font-semibold text-foreground">
            Getting Started with Today&apos;s Strands Hints
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Jump into today&apos;s interactive grid above, keep our progressive clues open alongside it, and work outward from the Spangram. Even seasoned solvers rely on an occasional <strong className="text-foreground">Strands hint</strong> when a clever pun disguises the final word.
          </p>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Bookmark StrandsHint for reliable daily <strong className="text-foreground">NYT Strands hints</strong>, spoiler-free answers, and hundreds of free playable archive puzzles whenever you want another round.
          </p>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-primary">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-heading text-2xl font-bold text-primary-foreground sm:text-3xl">
            Need Today&apos;s Strands Hints?
          </h2>
          <p className="mt-3 text-primary-foreground/80">
            Open today&apos;s full NYT Strands hints, Spangram breakdown, and strategy tips — reveal one clue at a time without spoiling the solve.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/strands-hint-today"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-primary shadow-lg transition-all hover:bg-white/90"
            >
              Get Today&apos;s Strands Hints
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/how-to-play-strands"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10"
            >
              How to Play
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
