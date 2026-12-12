import HomeComponent from "@/components/home";
import { Locale, LOCALES } from "@/i18n/routing";
import { constructMetadata } from "@/lib/metadata";
import { getLatestPuzzle, getPuzzleCount } from "@/lib/strands-data";
import dayjs from "dayjs";
import { Metadata } from "next";

type Params = Promise<{ locale: string }>;

// Revalidate every 60s so this page picks up new puzzle data from KV
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;
  const [latest, totalCount] = await Promise.all([
    getLatestPuzzle(),
    getPuzzleCount(),
  ]);
  const shortDate = latest ? dayjs(latest.printDate).format("MMM D") : null;
  const title =
    latest && shortDate
      ? `NYT Strands Hints (${shortDate}) — No-Spoiler Clues`
      : "NYT Strands Hints — Daily Clues & Spangram";
  const description =
    latest && shortDate
      ? `Get spoiler-free NYT Strands hints for ${shortDate} (#${latest.id}): progressive Spangram clues, theme words, and full answers — plus ${totalCount}+ free playable boards.`
      : `Get daily spoiler-free NYT Strands hints, Spangram clues, and full answers — plus play ${totalCount}+ past Strands puzzles free in your browser.`;

  return constructMetadata({
    page: "Home",
    title,
    description,
    keywords: [
      "strands hints",
      "nyt strands hints",
      "strands hint",
      "strands hint today",
      "strands archive free",
      "play past strands",
      "spangram hint",
      "strandshint",
    ],
    locale: locale as Locale,
    path: `/`,
    canonicalUrl: `/`,
  });
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Home({ params }: { params: Params }) {
  const { locale } = await params;

  return <HomeComponent locale={locale as Locale} />;
}
