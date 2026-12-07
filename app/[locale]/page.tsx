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
    title: "StrandsHint — NYT Strands Hints & Free Playable Archive",
    description: `Play ${totalCount}+ free past NYT Strands puzzles right in your browser, plus progressive spoiler-free hints and answers for today's Spangram and theme words. ${latestLabel}`,
    keywords: [
      "strands hint",
      "nyt strands hints",
      "strands archive free",
      "play past strands",
      "nyt strands archive",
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
