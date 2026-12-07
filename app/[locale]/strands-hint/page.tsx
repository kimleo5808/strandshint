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
import { breadcrumbSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import { ArrowRight } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

const TAG_LINKS = [
  { label: "Today's Hint", href: "/strands-hint-today" },
  { label: "How to Play", href: "/how-to-play-strands" },
  { label: "Puzzle Strategies", href: "/blog/strands-strategies-guide" },
  { label: "Common Patterns", href: "/blog/common-strands-patterns" },
  { label: "Beginner Guide", href: "/blog/beginners-guide-strands" },
  { label: "FAQ", href: "/strands-hint-faq" },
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
    description: `Play all ${count} past NYT Strands puzzles free without a paywall. Drag to connect letters, track solved games, or open progressive hints and Spangram answers by date.`,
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
              name: "Strands Hint",
              url: `${BASE_URL}/strands-hint`,
            },
          ])}
        />

        {/* Header */}
        <header className="text-center py-6">
          <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
            NYT Strands Archive — Play Free Past Puzzles &amp; Answers
          </h1>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
            Play all {totalCount} past NYT Strands puzzles right in your browser —
            100% free, no paywall required. Drag to connect letters, track your
            solved puzzles, or reveal progressive hints and Spangram solutions
            whenever you get stuck.
          </p>

          <ArchiveProgressBar allDates={allPuzzles.map((p) => p.printDate)} />

          <div className="mx-auto mt-6 max-w-3xl border-t border-border" />
        </header>

        {/* Tag cloud */}
        <nav className="py-6">
          <p className="text-center text-sm text-muted-foreground mb-3">
            Discover more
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

        {/* Bottom CTA */}
        <div className="mt-16 text-center py-8 border-t border-border">
          <p className="text-muted-foreground">
            Looking for today&apos;s Strands hint?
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
