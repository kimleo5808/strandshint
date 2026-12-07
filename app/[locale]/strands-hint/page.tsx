import { ArchiveProgressBar } from "@/components/strands/ArchiveProgressBar";
import { StrandsMonthSection } from "@/components/strands/StrandsMonthSection";
import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import {
  getAllPuzzles,
  getAvailableMonths,
  getLatestPuzzle,
  getPuzzleCount,
} from "@/lib/strands-data";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import { ArrowRight, CheckCircle2, Gamepad2, Lightbulb, ShieldCheck } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

const TAG_LINKS = [
  { label: "Today's Hint", href: "/strands-hint-today" },
  { label: "Yesterday's Answer", href: "/strands-hint-yesterday" },
  { label: "How to Play", href: "/how-to-play-strands" },
  { label: "Strands Statistics", href: "/strands-statistics" },
  { label: "Puzzle Strategies", href: "/blog/strands-strategies-guide" },
  { label: "FAQ", href: "/strands-hint-faq" },
];

const ARCHIVE_FAQ = [
  {
    question: "Is this NYT Strands archive completely free to play?",
    answer:
      "Yes. Unlike the official NYT Games archive that requires a paid subscription, our Strands archive is 100% free with no login or paywall. You can open any past date, play the full 6×8 board interactively, and view spoiler-free hints whenever you get stuck.",
  },
  {
    question: "How does progress tracking work in the Strands archive?",
    answer:
      "Every puzzle you start or solve in our Strands archive saves automatically to your browser's local storage. Your progress bar at the top tracks how many past boards you have completed, and each card shows a Solved or In Progress badge.",
  },
  {
    question: "How far back does the Strands archive go?",
    answer:
      "Our Strands archive stores hundreds of consecutive daily NYT Strands puzzles organized by month, from the newest release right back through earlier seasons. New boards are added automatically every day shortly after midnight Eastern Time.",
  },
  {
    question: "Can I replay a past Strands archive puzzle without seeing spoilers?",
    answer:
      "Yes. Opening any puzzle from the Strands archive loads Play Board mode first so you can drag or tap letters just like the live game. Answers stay folded inside the progressive hint ladder until you intentionally click Reveal.",
  },
  {
    question: "What if I only want the Spangram or answers from a past Strands archive puzzle?",
    answer:
      "Inside every Strands archive page, you can switch the board to Reveal Words to highlight individual paths on demand, or scroll to the full word reference table and strategy breakdown below the grid.",
  },
  {
    question: "How do I pick a random unsolved puzzle in the Strands archive?",
    answer:
      "Click the Play Random Puzzle button inside the progress bar near the top of this Strands archive page. It automatically selects an unsolved past board so you can practice without repeating puzzles you already finished.",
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

  return constructMetadata({
    page: "Archive",
    title: `NYT Strands Archive — Play ${count}+ Free Past Puzzles & Answers`,
    description: `Play ${count}+ past puzzles free in our NYT Strands archive with no paywall. Drag to connect letters, track solved games, or open spoiler-free hints and Spangram answers by date.`,
    keywords: [
      "strands archive",
      "nyt strands archive",
      "strands archive free",
      "play past strands",
      "strands hints and answers",
      "past strands games",
      "strands hint archive",
    ],
    locale: locale as Locale,
    path: `/strands-hint`,
    canonicalUrl: `/strands-hint`,
  });
}

export default async function StrandsHintPage({
  params,
}: {
  params: Params;
}) {
  await params;
  const allPuzzles = await getAllPuzzles();
  const months = await getAvailableMonths();
  const totalCount = await getPuzzleCount();
  const latestPuzzle = await getLatestPuzzle();

  // Group puzzles by month
  const puzzlesByMonth = new Map<string, typeof allPuzzles>();
  for (const puzzle of allPuzzles) {
    const month = puzzle.printDate.slice(0, 7);
    if (!puzzlesByMonth.has(month)) {
      puzzlesByMonth.set(month, []);
    }
    puzzlesByMonth.get(month)!.push(puzzle);
  }

  return (
    <div className="w-full grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", url: BASE_URL },
            {
              name: "NYT Strands Archive",
              url: `${BASE_URL}/strands-hint`,
            },
          ])}
        />
        <JsonLd data={faqPageSchema(ARCHIVE_FAQ)} />

        {/* Header */}
        <header className="text-center py-6">
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            NYT Strands Archive — Play Free Past Puzzles &amp; Answers
          </h1>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Play all {totalCount} past NYT Strands puzzles right in your browser inside our free{" "}
            <strong className="text-foreground">Strands archive</strong> — no paywall or account
            required. Drag to connect letters, track solved boards locally, or reveal progressive
            hints and Spangram solutions by date.
          </p>

          <ArchiveProgressBar allDates={allPuzzles.map((p) => p.printDate)} />

          <div className="mx-auto mt-6 max-w-3xl border-t border-border" />
        </header>

        {/* Tag cloud */}
        <nav className="py-6">
          <p className="text-center text-sm text-muted-foreground mb-3">
            Explore more Strands archive tools &amp; guides
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {TAG_LINKS.map((tag) => (
              <Link
                key={tag.label}
                href={tag.href}
                className="rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Monthly sections */}
        <div className="mt-8 space-y-14">
          {months.map((month) => {
            const puzzles = puzzlesByMonth.get(month) || [];
            return (
              <StrandsMonthSection
                key={month}
                month={month}
                puzzles={puzzles}
                latestId={latestPuzzle?.id}
              />
            );
          })}
        </div>

        {/* ── About & Guide to the Free Strands Archive ──────────────────── */}
        <section className="mt-16 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <h2 className="font-heading text-2xl font-bold text-foreground">
            About Our Free NYT Strands Archive ({totalCount}+ Playable Puzzles)
          </h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              The official New York Times Games hub rotates to a single new board every midnight
              Eastern Time and keeps older puzzles behind a subscription paywall. We built this free{" "}
              <strong className="text-foreground">Strands archive</strong> so word-puzzle fans can
              replay missed days, warm up before today&apos;s release, or study tricky past
              Spangrams anytime without hitting a lock screen.
            </p>
            <p>
              Every entry in our <strong className="text-foreground">Strands archive</strong>{" "}
              includes the exact original 6×8 letter grid, full drag-and-tap gameplay, a 3-word
              in-game hint meter, and a six-step spoiler-safe hint ladder. Whether you want to solve
              an old board from scratch or check a single stubborn corner word, this{" "}
              <strong className="text-foreground">Strands archive</strong> keeps spoilers neatly
              folded until you ask for them.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Gamepad2,
                title: "Playable Strands Archive Boards",
                body: "Every past date in the Strands archive opens as a working 6×8 game board with mouse drag, touch swipe, tap-to-spell, and live SVG paths.",
              },
              {
                icon: CheckCircle2,
                title: "Automatic Archive Progress",
                body: "Your solved count, in-progress boards, and emoji share grids save locally in your browser so you can binge the Strands archive across sessions.",
              },
              {
                icon: ShieldCheck,
                title: "Zero-Spoiler Hints & Answers",
                body: "Stuck on an older Strands archive puzzle? Reveal only the Spangram direction or opening letters first before viewing the full solution.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-xl border border-border bg-muted/20 p-4">
                <Icon className="h-5 w-5 text-primary mb-2" />
                <h3 className="font-heading text-sm font-bold text-foreground mb-1.5">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-8 font-heading text-lg font-bold text-foreground">
            How to Get the Most Out of the Strands Archive
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 text-sm text-muted-foreground">
            {[
              {
                step: "1. Practice with Random Past Boards",
                text: "Use the Play Random Puzzle button at the top of the Strands archive to jump straight into an unsolved board without scrolling through months.",
              },
              {
                step: "2. Study Spangram Patterns by Month",
                text: "Browsing the Strands archive chronologically reveals how NYT editors vary horizontal, vertical, and diagonal Spangrams across weeks.",
              },
              {
                step: "3. Compare Word Lengths & Coordinates",
                text: "Each Strands archive page includes a full word reference table with starting rows and columns so you can analyze where tricky corners hide.",
              },
              {
                step: "4. Pair the Strands Archive with Statistics",
                text: "After solving a batch of boards from the Strands archive, visit our Strands Statistics page to explore letter frequency heatmaps and length trends.",
              },
            ].map((tip) => (
              <div key={tip.step} className="rounded-xl border border-border/70 p-4">
                <p className="font-semibold text-foreground text-sm mb-1">{tip.step}</p>
                <p className="text-xs leading-relaxed">{tip.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Archive FAQ */}
        <section className="mt-12">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <h2 className="font-heading text-2xl font-bold text-foreground text-center">
              NYT Strands Archive — Frequently Asked Questions
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {ARCHIVE_FAQ.map((item) => (
              <details
                key={item.question}
                className="group rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-3 font-heading text-sm font-bold text-foreground list-none">
                  <span>{item.question}</span>
                  <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180">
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

        {/* Bottom CTA */}
        <div className="mt-14 text-center py-8 border-t border-border">
          <p className="text-muted-foreground">
            Finished practicing in the Strands archive and ready for today&apos;s board?
          </p>
          <Link
            href="/strands-hint-today"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cta px-7 py-3.5 text-sm font-bold text-cta-foreground shadow-lg transition-all hover:bg-cta/90"
          >
            View Today&apos;s Strands Hint
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
