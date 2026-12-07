import { BASE_URL } from "@/config/site";
import { Locale, LOCALES } from "@/i18n/routing";
import { breadcrumbSchema, faqPageSchema, JsonLd } from "@/lib/jsonld";
import { constructMetadata } from "@/lib/metadata";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale } = await params;

  return constructMetadata({
    page: "FAQ",
    title: "Strands Hint FAQ — Rules, Spangram & Hint System Questions",
    description:
      "Find clear answers in our Strands hint FAQ: how a Strands hint works, Spangram rules, daily midnight ET reset times, free archive replay, and solving tips.",
    keywords: [
      "strands hint faq",
      "strands hint",
      "nyt strands questions",
      "strands puzzle help",
      "strands game faq",
      "how does strands work",
    ],
    locale: locale as Locale,
    path: `/strands-hint-faq`,
    canonicalUrl: `/strands-hint-faq`,
  });
}

interface FaqGroup {
  id: string;
  title: string;
  intro: string;
  items: { question: string; answer: string }[];
}

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: "rules",
    title: "Gameplay Rules & Basics",
    intro:
      "Core questions about how NYT Strands plays, letter connection rules, and what makes the 6×8 board different from classic word searches.",
    items: [
      {
        question: "What is NYT Strands?",
        answer:
          "NYT Strands is a daily word-search puzzle published by The New York Times. Every day presents a 6×8 grid of 48 letters and a short thematic prompt. Your objective is to uncover every category word hidden in the grid plus one edge-to-edge Spangram, with every single letter used exactly once.",
      },
      {
        question: "How do words connect on the Strands grid?",
        answer:
          "Words connect horizontally, vertically, and diagonally, and a single answer can bend and change direction multiple times. Each tile can only be used once per word, paths cannot cross over themselves, and solved answers never overlap.",
      },
      {
        question: "What is the minimum word length in Strands?",
        answer:
          "Every valid entry — including category answers, the Spangram, and off-theme words used to charge a Strands hint — must be at least 4 letters long. Three-letter words are rejected by the game.",
      },
      {
        question: "Is there a guess limit or penalty for wrong words?",
        answer:
          "No. Unlike Wordle or Connections, Strands has no strike limit and no countdown timer. Testing combinations freely never costs you the game, and finding valid off-theme words actually helps you earn an in-game Strands hint faster.",
      },
      {
        question: "Are proper nouns, plurals, or hyphenated words allowed in Strands?",
        answer:
          "Regular off-theme guesses used to charge hints must be standard dictionary words (usually excluding proper nouns and abbreviations). However, daily category words and Spangrams can include well-known proper nouns, brand names, or two-word phrases written without spaces or hyphens whenever the daily clue calls for them.",
      },
    ],
  },
  {
    id: "hint-system",
    title: "Strands Hint System & Spoiler-Free Clues",
    intro:
      "Everything about earning hints inside the NYT game and using a progressive Strands hint on StrandsHint without spoiling the entire board.",
    items: [
      {
        question: "How do you earn an in-game Strands hint?",
        answer:
          "Inside the official NYT Strands game, every three valid 4+ letter words that do not belong to the daily category fill the hint bar. Once full, tapping Hint highlights all the tiles of one unsolved category word so you can unscramble it.",
      },
      {
        question: "What happens if you use a second Strands hint on the same word?",
        answer:
          "If a word is already ringed by an active Strands hint and you earn three more off-theme words, tapping Hint again draws the exact connected letter path from start to finish so you can trace it immediately.",
      },
      {
        question: "How does the progressive Strands hint ladder on StrandsHint work?",
        answer:
          "Our Strands hint ladder splits help into six gradual tiers: Step 1 gives a spoiler-free Spangram length and edge direction, Steps 2 and 3 reveal opening letters, Steps 4 and 5 show the word list and Spangram, and Step 6 displays the fully highlighted grid. You open only the exact Strands hint you need.",
      },
      {
        question: "Does using a Strands hint break your streak or show up when sharing?",
        answer:
          "Using an in-game Strands hint does not prevent you from completing the puzzle, though each hint used appears as a lightbulb emoji (💡) in your shareable result grid. Checking a gentle direction Strands hint on our site keeps your official share grid lightbulb-free.",
      },
      {
        question: "Why does the hint button stay grayed out even after I find words?",
        answer:
          "To fill the hint button, each off-theme word must be at least 4 letters long, appear in the game's accepted dictionary, and not be a duplicate of an earlier word you already submitted on the same board. Repeating the same word or tracing 3-letter words will not add charge toward your next Strands hint.",
      },
    ],
  },
  {
    id: "spangram",
    title: "Spangram Questions & Strategy",
    intro:
      "Why the yellow/gold Spangram is the anchor of every board and how to spot it early.",
    items: [
      {
        question: "What is a Spangram (or spanogram) in Strands?",
        answer:
          "The Spangram — frequently searched as 'spanogram' — is the single anchor word or two-word phrase in every Strands board that stretches from one edge to the opposite edge (top to bottom or left to right). Highlighted in gold, it directly defines the category behind the daily clue.",
      },
      {
        question: "Can a Spangram be two words combined?",
        answer:
          "Yes. Many Spangrams are compound phrases written without spaces, such as UPWARDMOBILITY or STICKYFINGERS. When using a Spangram Strands hint, pay attention to the total letter count — 11+ letters almost always signals a two-word phrase.",
      },
      {
        question: "Should I look for the Spangram first or regular board words first?",
        answer:
          "Either order works, though spotting the Spangram early physically splits the 6×8 grid into smaller zones and immediately clarifies ambiguous wordplay. If the Spangram hides at first, clearing two short 4- or 5-letter corner words usually exposes its path.",
      },
      {
        question: "What is the best strategy before opening a full Strands hint?",
        answer:
          "Read the daily clue for puns or idioms, scan opposite borders for the Spangram, and check common suffixes like -ING, -ER, or -TION. If one pocket still stalls you, start with our spoiler-free coordinate table or Step 1 Strands hint rather than jumping straight to the full answers.",
      },
    ],
  },
  {
    id: "archive-schedule",
    title: "Daily Reset Schedule, Free Archive & Site Info",
    intro:
      "Release times across time zones, how our free playable archive works, and answers about StrandsHint.",
    items: [
      {
        question: "When does a new NYT Strands puzzle and Strands hint come out?",
        answer:
          "A new NYT Strands puzzle launches daily at midnight Eastern Time (ET) — 9 PM Pacific, 5 AM GMT, and 1 PM JST. Our Strands hint today page and playable board refresh automatically shortly after midnight.",
      },
      {
        question: "Can I replay yesterday's Strands puzzle or older archive games for free?",
        answer:
          "Yes. While the official NYT app puts older puzzles behind a subscription paywall, our free Strands Archive lets you replay hundreds of past 6×8 boards right in your browser with local progress tracking and an optional Strands hint ladder on every date.",
      },
      {
        question: "How are the hints and difficulty ratings on StrandsHint generated?",
        answer:
          "Every Strands hint, coordinate table, and difficulty estimate is derived directly from the official daily board coordinates, Spangram path, and word lengths. Our Easy / Medium / Hard badge is an unofficial heuristic to help you gauge board complexity at a glance.",
      },
      {
        question: "Is StrandsHint affiliated with The New York Times?",
        answer:
          "No. StrandsHint is an independent fan resource providing free daily Strands hint guides, playable archives, and puzzle statistics. NYT Strands is a trademark of The New York Times Company.",
      },
      {
        question: "How is my solved archive progress stored on StrandsHint?",
        answer:
          "Your playable board progress, completed puzzles, and hint counts are stored locally inside your browser's localStorage — no account, email, or login is required. Because progress lives locally on your device, switching browsers or clearing site storage resets your archive completion bar.",
      },
      {
        question: "Can I play Strands on both mobile touchscreens and desktop browsers?",
        answer:
          "Yes. Every interactive grid on StrandsHint supports continuous mouse dragging, mobile finger swiping, and sequential tap-to-spell input. If you ever drag onto the wrong neighboring letter, simply slide back one tile to undo the last step before releasing.",
      },
      {
        question: "What do the Easy, Medium, and Hard difficulty ratings mean?",
        answer:
          "Because The New York Times does not publish official difficulty scores for Strands, we compute a lightweight heuristic from each board's word count, average word length, and Spangram length. Boards with longer Spangrams or seven or more twisting answers generally rate Medium or Hard so you know what to expect before opening a Strands hint.",
      },
    ],
  },
];

const ALL_FAQ_ITEMS = FAQ_GROUPS.flatMap((g) => g.items);

export default async function FAQPage({ params }: { params: Params }) {
  await params;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8 grid-bg">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: BASE_URL },
          { name: "Strands Hint FAQ", url: `${BASE_URL}/strands-hint-faq` },
        ])}
      />
      <JsonLd data={faqPageSchema(ALL_FAQ_ITEMS)} />

      {/* Header */}
      <header className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-sky-50/90 via-card to-card p-6 sm:p-8 shadow-sm dark:border-primary/40 dark:from-slate-900/70 dark:via-card dark:to-card">
        <div className="relative">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">
              Help Center &amp; Reference
            </span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
            Strands Hint FAQ — Common Questions Answered
          </h1>
          <p className="mt-2 text-muted-foreground leading-relaxed">
            Clear, practical answers in our <strong className="text-foreground">Strands hint FAQ</strong>{" "}
            covering official NYT Strands rules, Spangram mechanics, how to use a spoiler-free{" "}
            <strong className="text-foreground">Strands hint</strong>, daily reset times, and our
            free playable archive.
          </p>

          {/* Topic jump pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {FAQ_GROUPS.map((group) => (
              <a
                key={group.id}
                href={`#${group.id}`}
                className="rounded-full border border-border bg-background px-3.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {group.title}
              </a>
            ))}
          </div>
        </div>
      </header>

      {/* Quick Reference Table */}
      <section className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-foreground mb-3">
          NYT Strands &amp; Strands Hint Quick Reference
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="py-2 px-3 text-left font-heading text-xs uppercase text-muted-foreground">
                  Topic
                </th>
                <th className="py-2 px-3 text-left font-heading text-xs uppercase text-muted-foreground">
                  Key Rule / Answer
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-muted-foreground">
              <tr>
                <td className="py-2.5 px-3 font-semibold text-foreground">Grid Size</td>
                <td className="py-2.5 px-3">6 columns × 8 rows (48 letters, every letter used once)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-foreground">Daily Release</td>
                <td className="py-2.5 px-3">Midnight Eastern Time (ET) every day</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-foreground">In-Game Strands Hint</td>
                <td className="py-2.5 px-3">3 valid 4+ letter non-theme words unlock 1 highlighted word</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-foreground">Progressive Strands Hint</td>
                <td className="py-2.5 px-3">6 spoiler-safe tiers on StrandsHint (direction → letters → full grid)</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-foreground">Share Emojis</td>
                <td className="py-2.5 px-3">🔵 category word · 🟡 Spangram · 💡 in-game hint used</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Categorized FAQ Groups */}
      <div className="mt-10 space-y-10">
        {FAQ_GROUPS.map((group) => (
          <section key={group.id} id={group.id} className="scroll-mt-24">
            <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">
              {group.title}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground mb-4">
              {group.intro}
            </p>
            <div className="space-y-3">
              {group.items.map((item) => (
                <details
                  key={item.question}
                  className="group rounded-xl border border-border bg-card transition-colors open:border-primary/30 open:bg-primary/[0.03] shadow-sm"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[0.95rem] leading-snug">{item.question}</h3>
                    <ChevronDown className="h-4 w-4 shrink-0 text-primary transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Cross-links */}
      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/strands-hint-today"
          className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-center hover:border-primary/50 transition-colors"
        >
          <p className="text-sm font-bold text-primary">Strands Hint Today</p>
          <p className="text-xs text-muted-foreground mt-1">Play today&apos;s board &amp; clues →</p>
        </Link>
        <Link
          href="/strands-hint"
          className="rounded-xl border border-border bg-card p-4 text-center hover:border-primary/40 transition-colors"
        >
          <p className="text-sm font-bold text-foreground">Free Strands Archive</p>
          <p className="text-xs text-muted-foreground mt-1">Replay 370+ past puzzles →</p>
        </Link>
        <Link
          href="/strands-statistics"
          className="rounded-xl border border-border bg-card p-4 text-center hover:border-primary/40 transition-colors"
        >
          <p className="text-sm font-bold text-foreground">Strands Statistics</p>
          <p className="text-xs text-muted-foreground mt-1">Letter heatmaps &amp; trends →</p>
        </Link>
      </div>

      {/* CTA */}
      <div className="mt-8 rounded-2xl bg-gradient-to-br from-primary to-primary/90 p-6 sm:p-8 text-center text-primary-foreground">
        <h2 className="font-heading text-xl font-bold">
          Still Need a Strands Hint for Today&apos;s Board?
        </h2>
        <p className="mt-1.5 text-sm opacity-90">
          Jump straight into today&apos;s interactive puzzle and progressive Strands hint ladder, or
          read our complete rules walkthrough.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/strands-hint-today"
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-primary transition-all hover:bg-white/90"
          >
            Today&apos;s Strands Hint
          </Link>
          <Link
            href="/how-to-play-strands"
            className="rounded-xl border-2 border-white/30 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/10"
          >
            How to Play Strands
          </Link>
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
