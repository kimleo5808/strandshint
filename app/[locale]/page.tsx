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
  const latestLabel = latest
    ? `Updated for ${dayjs(latest.printDate).format("MMM D, YYYY")} (#${latest.id}).`
    : "Updated daily.";

  return constructMetadata({
    page: "Home",
    title: "Strands Hints Today & Free Playable Archive | StrandsHint",
    description: `Get daily NYT Strands hints, spoiler-free Spangram clues, and full answers — plus play ${totalCount}+ past Strands puzzles free in your browser. ${latestLabel}`,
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
