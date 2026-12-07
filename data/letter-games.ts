export type LetterGameData = {
  wordLength: number;
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  intro: string;
  strategies: { title: string; content: string }[];
  benefits: string[];
};

export const LETTER_GAMES: LetterGameData[] = [
  {
    wordLength: 4,
    slug: "4-letters",
    title: "4 Letter Wordle - Free Unlimited Word Game",
    description:
      "Play 4 Letter Wordle online for free. Guess the hidden 4-letter word in 6 tries with unlimited 4 Letter Wordle games, strategy tips, and best starting words.",
    keywords: [
      "4 letter wordle",
      "4 letter word game",
      "wordle 4 letters",
      "4 letter wordle unlimited",
      "4 letter wordle free",
      "4 letter word guessing game",
      "easy wordle",
      "short word puzzle",
    ],
    intro:
      "In 4 Letter Wordle, you have 6 tries to uncover a hidden 4-letter word using green, yellow, and gray tile feedback. Because each board has only four slots, 4 Letter Wordle rewards sharp vowel checks and fast elimination — making every single guess count.",
    strategies: [
      {
        title: "Start With SALE or TIRE",
        content:
          "Top 4 Letter Wordle openers like SALE, TIRE, or RATE test the highest-frequency letters (S, A, L, E, T, I, R) on turn one and expose the board structure immediately.",
      },
      {
        title: "Pin Down Vowels Early",
        content:
          "Most 4 Letter Wordle answers carry one or two vowels. Testing AIDE or EURO early separates consonant-heavy roots from double-vowel pairs before you risk rhyming traps.",
      },
      {
        title: "Watch Rhyming Traps & Doubles",
        content:
          "Short families like _AKE, _INE, and doubled words like BOOK, FEET, and BALL are classic 4 Letter Wordle traps. Use a burner word on guess 3 or 4 whenever four rhyming options remain.",
      },
    ],
    benefits: [
      "Fastest 4 Letter Wordle sessions — ideal for 1–2 minute warm-ups",
      "Builds sharp consonant-cluster and rhyming-trap awareness",
      "Great warm-up before tackling NYT Strands or classic 5 Letter Wordle",
      "Unlimited free 4 Letter Wordle boards with zero account required",
    ],
  },
  {
    wordLength: 5,
    slug: "5-letters",
    title: "5 Letter Wordle - The Classic Free Word Game",
    description:
      "Play the classic 5 Letter Wordle online for free. Enjoy unlimited 5 Letter Wordle boards, best starting words, and proven strategy tips with no download required.",
    keywords: [
      "5 letter wordle",
      "classic wordle",
      "wordle 5 letters",
      "5 letter word game",
      "5 letter wordle free",
      "5 letter wordle unlimited",
      "wordle game online",
      "five letter word game",
    ],
    intro:
      "5 Letter Wordle is the classic format that turned daily word deduction into a worldwide habit. You have 6 tries to crack a curated 5-letter answer using green, yellow, and gray tile clues — and here you can play unlimited 5 Letter Wordle rounds whenever you want.",
    strategies: [
      {
        title: "Open With CRANE, SLATE, or RAISE",
        content:
          "Data across our 5 Letter Wordle dictionary shows CRANE, SLATE, and RAISE cover the highest-frequency vowels and consonants (E, A, R, S, T, L, N, C) with zero wasted duplicate letters.",
      },
      {
        title: "Master the Two-Word Opening",
        content:
          "Pairing CRANE with DOUBT or CLIMB in 5 Letter Wordle probes 10 distinct high-value letters in two rows, shrinking thousands of candidates to a handful by guess 3.",
      },
      {
        title: "Defuse _IGHT and _ATCH Traps",
        content:
          "When four green letters lock in during 5 Letter Wordle, resist guessing one consonant at a time. Play one elimination word containing four candidate starting letters to protect your streak.",
      },
    ],
    benefits: [
      "Authentic 5 Letter Wordle gameplay with over 2,000 curated answer words",
      "Unlimited practice rounds to sharpen your daily NYT Wordle average",
      "Balanced mix of vowel placement, consonant blends, and double-letter clues",
      "Free browser-based 5 Letter Wordle with no login or download required",
    ],
  },
  {
    wordLength: 6,
    slug: "6-letters",
    title: "6 Letter Wordle - Free Unlimited Word Game Online",
    description:
      "Play 6 Letter Wordle free online with unlimited games. Crack the hidden 6-letter word in 6 tries with 6 Letter Wordle strategy tips, best openers, and affix guides.",
    keywords: [
      "6 letter wordle",
      "6 letter word game",
      "wordle 6 letters",
      "6 letter wordle free",
      "6 letter wordle unlimited",
      "six letter wordle",
      "6 letter word puzzle",
      "6 letter wordle online",
    ],
    intro:
      "6 Letter Wordle raises the stakes beyond the classic 5-letter grid by adding one extra slot — multiplying the answer pool nearly tenfold. Every 6 Letter Wordle board rewards prefix awareness, double-letter checks, and strong consonant-blend recognition.",
    strategies: [
      {
        title: "Open With STRAIN or PLANET",
        content:
          "In 6 Letter Wordle, six-letter openers like STRAIN, PLANET, and CASTLE probe six unique high-frequency letters at once and reveal common endings like -ER, -ED, or -LE.",
      },
      {
        title: "Split Into Prefix + Root",
        content:
          "6 Letter Wordle is where UN-, RE-, DE-, and IN- prefixes start dominating (UNLOCK, REFORM, DECIDE). Locking a two-letter prefix reduces the remaining puzzle to a simple 4-letter solve.",
      },
      {
        title: "Check Double Letters Early",
        content:
          "Nearly a quarter of 6 Letter Wordle solutions repeat a letter (BUTTER, COFFEE, KITTEN, GARDEN). Whenever four or five letters are known and nothing fits, test a doubled vowel or consonant.",
      },
    ],
    benefits: [
      "Natural next challenge once classic 5 Letter Wordle feels routine",
      "Trains prefix, suffix, and double-letter spotting across 6 Letter Wordle grids",
      "Expands everyday vocabulary with unlimited free 6 Letter Wordle rounds",
      "Plays instantaneously in any browser with zero sign-up needed",
    ],
  },
  {
    wordLength: 7,
    slug: "7-letters",
    title: "7 Letter Wordle - Free Advanced Word Game",
    description:
      "Play 7 Letter Wordle free online with unlimited games. Tackle our advanced 7 Letter Wordle puzzle with 34,000+ words, root breakdowns, and suffix strategies.",
    keywords: [
      "7 letter wordle",
      "7 letter word game",
      "wordle 7 letters",
      "7 letter wordle free",
      "7 letter wordle unlimited",
      "seven letter wordle",
      "advanced wordle",
      "hard word game",
    ],
    intro:
      "7 Letter Wordle marks the transition from casual guessing to true structural word solving. With tens of thousands of valid 7-letter words and heavy suffix clustering, winning 7 Letter Wordle consistently means spotting roots, prefixes, and endings early.",
    strategies: [
      {
        title: "Open With STRANGE or ROAMING",
        content:
          "Strong 7 Letter Wordle openers like STRANGE, ROAMING, and PAINTER test seven unique high-frequency characters and immediately probe common endings such as -ING and -ER.",
      },
      {
        title: "Lock Common Suffixes First",
        content:
          "Thousands of 7 Letter Wordle answers end in -ING, -ION, -OUS, -FUL, or -ERS. Confirming a three-letter suffix on guess 2 shrinks the remaining board down to a four-letter root.",
      },
      {
        title: "Think in Root + Affix Pairs",
        content:
          "Most 7 Letter Wordle solutions combine a familiar root with a standard affix (RE+START, UN+HAPPY, WALK+ING). Breaking the grid into chunks beats brute-force letter guessing.",
      },
    ],
    benefits: [
      "Builds structural word awareness across every 7 Letter Wordle board",
      "Rich 7-letter dictionary covering everyday, compound, and inflected forms",
      "Directly strengthens suffix recognition for NYT Strands and Scrabble Bingos",
      "Unlimited free 7 Letter Wordle play with instant browser resets",
    ],
  },
  {
    wordLength: 8,
    slug: "8-letters",
    title: "8 Letter Wordle - Free Expert Word Game",
    description:
      "Play 8 Letter Wordle free online with unlimited games. Master our expert 8 Letter Wordle challenge with compound word tactics, suffix anchors, and top openers.",
    keywords: [
      "8 letter wordle",
      "8 letter word game",
      "wordle 8 letters",
      "8 letter wordle free",
      "8 letter wordle unlimited",
      "eight letter wordle",
      "expert word game",
      "hard wordle game",
    ],
    intro:
      "8 Letter Wordle enters genuine expert territory. Even with eight letter slots to map, you still get only 6 guesses — so winning 8 Letter Wordle depends on spotting compound halves, four-letter suffixes, and high-information opening rows.",
    strategies: [
      {
        title: "Open With ABSOLUTE or STRONGLY",
        content:
          "In 8 Letter Wordle, eight-unique-letter openers like ABSOLUTE, STRONGLY, and CREATION sample nearly a third of the alphabet on turn one while testing realistic syllable patterns.",
      },
      {
        title: "Decompose Into Two Clean Halves",
        content:
          "Many 8 Letter Wordle answers split neatly into 4+4 compounds (BASE+BALL, OVER+COME, STAR+FISH) or prefix+root+suffix triples. Identifying either half unlocks the entire row.",
      },
      {
        title: "Anchor High-Frequency Endings",
        content:
          "Four-letter suffixes such as -TION, -MENT, -ABLE, -NESS, and -LESS dominate 8 Letter Wordle boards. Locking the final four slots early lets you solve the front half calmly.",
      },
    ],
    benefits: [
      "Expert-tier 8 Letter Wordle challenge built for experienced puzzle solvers",
      "Trains compound-word and suffix decomposition under a 6-guess limit",
      "Expands academic and professional vocabulary through unlimited play",
      "Free browser-based 8 Letter Wordle with zero downloads or accounts",
    ],
  },
  {
    wordLength: 9,
    slug: "9-letters",
    title: "9 Letter Wordle - Free Master-Level Word Game",
    description:
      "Play 9 Letter Wordle free online with unlimited games. Conquer our master-level 9 Letter Wordle puzzle featuring 3–4 syllable words, compounds, and root guides.",
    keywords: [
      "9 letter wordle",
      "9 letter word game",
      "wordle 9 letters",
      "9 letter wordle free",
      "9 letter wordle unlimited",
      "nine letter wordle",
      "master word game",
      "hard word puzzle",
    ],
    intro:
      "9 Letter Wordle is built for veteran word-puzzle players who want deep multi-syllable deduction. Almost every 9 Letter Wordle solution spans three or four syllables, blending academic vocabulary, compound nouns, and layered prefixes and suffixes.",
    strategies: [
      {
        title: "Open With EDUCATION or TRAMPLING",
        content:
          "A classic 9 Letter Wordle opener like EDUCATION sweeps all five vowels in one turn, while TRAMPLING tests seven powerhouse consonants plus A and I to anchor the consonant skeleton.",
      },
      {
        title: "Think in 3-to-4 Syllable Chunks",
        content:
          "Instead of reading nine loose tiles in 9 Letter Wordle, sound out syllable blocks like BEAU-TI-FUL, CHOC-O-LATE, or AD-VEN-TURE to narrow candidate patterns immediately.",
      },
      {
        title: "Test Compound Word Splits Early",
        content:
          "Words like BUTTERFLY, SUNFLOWER, SOMETHING, and EVERYBODY appear frequently in 9 Letter Wordle. Whenever the opening four or five tiles form a standalone noun, test a compound ending.",
      },
    ],
    benefits: [
      "Master-level 9 Letter Wordle challenge for dedicated daily solvers",
      "Sharpens multi-syllable rhythm and academic vocabulary naturally",
      "Compound recognition carries straight over to long NYT Strands Spangrams",
      "Unlimited free 9 Letter Wordle puzzles right in your browser",
    ],
  },
  {
    wordLength: 10,
    slug: "10-letters",
    title: "10 Letter Wordle - Free Ultimate Word Challenge",
    description:
      "Play 10 Letter Wordle free online with unlimited games. Test your vocabulary on 10 Letter Wordle with 4+ syllable words, Latin and Greek roots, and expert tactics.",
    keywords: [
      "10 letter wordle",
      "10 letter word game",
      "wordle 10 letters",
      "10 letter wordle free",
      "10 letter wordle unlimited",
      "ten letter wordle",
      "ultimate word game",
      "extreme word puzzle",
    ],
    intro:
      "10 Letter Wordle pushes classic six-guess deduction to an elite level. Most 10 Letter Wordle answers are four-syllable academic, scientific, or compound terms like ATMOSPHERE, BACKGROUND, and IMPOSSIBLE where classical roots and suffixes unlock the grid.",
    strategies: [
      {
        title: "Open With BACKGROUND or LEMONGRASS",
        content:
          "Playing ten unique letters on row one of 10 Letter Wordle — such as BACKGROUND or SUBTROPICAL-style stems — clears nearly 40% of the alphabet before guess 2 even begins.",
      },
      {
        title: "Leverage Latin & Greek Roots",
        content:
          "Recognizing classical roots like TELE-, MICRO-, TRANS-, -GRAPH, and -OLOGY cuts every 10 Letter Wordle grid cleanly in half when letter-by-letter guessing stalls.",
      },
      {
        title: "Lock the Final 4-Letter Suffix",
        content:
          "In 10 Letter Wordle, heavy endings like -TION, -MENT, -ABLE, -NESS, and -ICAL appear constantly. Confirming the final four tiles turns a daunting 10-slot board into a manageable 6-letter stem.",
      },
    ],
    benefits: [
      "Elite 10 Letter Wordle challenge designed for advanced vocabulary builders",
      "Reinforces Latin and Greek root recognition useful in writing and exams",
      "Turns 10-slot grids into structured prefix + root + suffix deduction",
      "Unlimited free 10 Letter Wordle play with zero sign-up required",
    ],
  },
  {
    wordLength: 11,
    slug: "11-letters",
    title: "11 Letter Wordle - The Ultimate Word Challenge",
    description:
      "Play 11 Letter Wordle free online with unlimited games. Take on the hardest 11 Letter Wordle format with 4–5 syllable words like INFORMATION and DEVELOPMENT.",
    keywords: [
      "11 letter wordle",
      "11 letter word game",
      "wordle 11 letters",
      "11 letter wordle free",
      "11 letter wordle unlimited",
      "eleven letter wordle",
      "hardest wordle",
      "extreme word puzzle",
    ],
    intro:
      "11 Letter Wordle represents the ultimate ceiling of classic Wordle gameplay. Every 11 Letter Wordle answer stretches across four or five syllables — words like INFORMATION, DEVELOPMENT, INDEPENDENT, and COMFORTABLE — rewarding disciplined morpheme breakdown.",
    strategies: [
      {
        title: "Open With PERSONALITY or COUNTRYSIDE",
        content:
          "An 11-letter opener with rich unique letters in 11 Letter Wordle — like PERSONALITY or COUNTRYSIDE — maps almost half the alphabet on guess one and immediately highlights syllable rhythm.",
      },
      {
        title: "Break Every Word Into Three Morphemes",
        content:
          "Nearly every 11 Letter Wordle target follows Prefix + Root + Suffix (IN+DEPEND+ENT, DE+VELOP+MENT, COM+FORT+ABLE). Solve the affix frame first and the middle root clicks into place.",
      },
      {
        title: "Cluster Candidates by Domain",
        content:
          "Science (TEMPERATURE), business (PERFORMANCE), education (EXPLANATION), and tech (INFORMATION) supply most 11 Letter Wordle targets. Matching confirmed tiles to a domain speeds up guesses 3 and 4.",
      },
    ],
    benefits: [
      "Maximum-difficulty 11 Letter Wordle format for true word-game masters",
      "Sharpens multi-morpheme analysis across academic and technical vocabulary",
      "Two high-coverage opening rows map over 20 letters of the alphabet",
      "Unlimited free 11 Letter Wordle games with instant browser play",
    ],
  },
];

export function getLetterGameBySlug(slug: string): LetterGameData | undefined {
  return LETTER_GAMES.find((g) => g.slug === slug);
}

export const LETTER_GAME_SLUGS = LETTER_GAMES.map((g) => g.slug);
