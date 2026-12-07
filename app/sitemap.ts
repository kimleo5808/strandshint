import { siteConfig } from '@/config/site'
import { getAllPuzzles } from '@/lib/strands-data'
import { getAllConnections } from '@/lib/connections-data'
import { getAllWordles } from '@/lib/wordle-hints-data'
import {
  CONNECTIONS_INDEX_WINDOW_DAYS,
  isWithinIndexWindow,
  STRANDS_INDEX_WINDOW_DAYS,
  WORDLE_INDEX_WINDOW_DAYS,
} from '@/lib/puzzle-indexing'
import { getPosts } from '@/lib/getBlogs'
import { GUIDE_SLUGS } from '@/data/guides'
import { MetadataRoute } from 'next'

const siteUrl = siteConfig.url

// Revalidate hourly so the sitemap tracks new daily puzzles from KV without
// staying pinned to the build-time JSON snapshot.
export const revalidate = 3600

// Fixed date for evergreen pages so Google does not dismiss lastmod as
// auto-generated noise on every ISR tick.
const EVERGREEN_LAST_MODIFIED = new Date('2026-12-07T00:00:00Z')

type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never'
  | undefined

function safeDate(dateInput?: string | Date): Date {
  if (!dateInput) return EVERGREEN_LAST_MODIFIED
  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput)
  return Number.isNaN(parsed.getTime()) ? EVERGREEN_LAST_MODIFIED : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allPuzzles, allConnections, allWordles, { posts }] = await Promise.all([
    getAllPuzzles(),
    getAllConnections(),
    getAllWordles(),
    getPosts('en'),
  ])

  const latestStrandsDate = allPuzzles[0]?.printDate
  const latestConnectionsDate = allConnections[0]?.printDate
  const latestWordleDate = allWordles[0]?.printDate

  const strandsLastMod = safeDate(latestStrandsDate)
  const connectionsLastMod = safeDate(latestConnectionsDate)
  const wordleLastMod = safeDate(latestWordleDate)

  const dailyPages: {
    path: string
    freq: ChangeFrequency
    priority: number
    lastModified: Date
  }[] = [
    { path: '', freq: 'daily', priority: 1.0, lastModified: strandsLastMod },
    { path: '/strands-hint-today', freq: 'daily', priority: 0.95, lastModified: strandsLastMod },
    { path: '/strands-unlimited', freq: 'daily', priority: 0.9, lastModified: strandsLastMod },
    { path: '/strands-hint', freq: 'daily', priority: 0.9, lastModified: strandsLastMod },
    { path: '/strands-hint-yesterday', freq: 'daily', priority: 0.85, lastModified: strandsLastMod },
    { path: '/strands-statistics', freq: 'weekly', priority: 0.75, lastModified: strandsLastMod },
    { path: '/connections-hint-today', freq: 'daily', priority: 0.85, lastModified: connectionsLastMod },
    { path: '/connections-unlimited', freq: 'daily', priority: 0.9, lastModified: connectionsLastMod },
    { path: '/connections-hint', freq: 'daily', priority: 0.75, lastModified: connectionsLastMod },
    { path: '/wordle-hint-today', freq: 'daily', priority: 0.85, lastModified: wordleLastMod },
    { path: '/wordle-unlimited', freq: 'daily', priority: 0.9, lastModified: wordleLastMod },
    { path: '/wordle-hint', freq: 'daily', priority: 0.75, lastModified: wordleLastMod },
  ]

  const evergreenPages: { path: string; freq: ChangeFrequency; priority: number }[] = [
    { path: '/how-to-play-strands', freq: 'monthly', priority: 0.8 },
    { path: '/how-to-play-connections', freq: 'monthly', priority: 0.7 },
    { path: '/connections-purple-group', freq: 'monthly', priority: 0.8 },
    { path: '/word-finder', freq: 'monthly', priority: 0.75 },
    { path: '/anagram-solver', freq: 'monthly', priority: 0.75 },
    { path: '/wordle-solver', freq: 'monthly', priority: 0.75 },
    { path: '/strands-hint-faq', freq: 'monthly', priority: 0.75 },
    { path: '/about', freq: 'monthly', priority: 0.5 },
    { path: '/contact', freq: 'monthly', priority: 0.4 },
    { path: '/privacy-policy', freq: 'yearly', priority: 0.3 },
    { path: '/terms-of-service', freq: 'yearly', priority: 0.3 },
  ]

  const pages: MetadataRoute.Sitemap = [
    ...dailyPages.map(({ path, freq, priority, lastModified }) => ({
      url: `${siteUrl}${path}`,
      lastModified,
      changeFrequency: freq,
      priority,
    })),
    ...evergreenPages.map(({ path, freq, priority }) => ({
      url: `${siteUrl}${path}`,
      lastModified: EVERGREEN_LAST_MODIFIED,
      changeFrequency: freq,
      priority,
    })),
  ]

  // Letter game pages (4-11 letters)
  const letterGamePages: MetadataRoute.Sitemap = [4, 5, 6, 7, 8, 9, 10, 11].map((n) => ({
    url: `${siteUrl}/${n}-letters`,
    lastModified: EVERGREEN_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))

  // Guides pages
  const guidesIndex: MetadataRoute.Sitemap[number] = {
    url: `${siteUrl}/guides`,
    lastModified: EVERGREEN_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.7,
  }

  const guidePages: MetadataRoute.Sitemap = GUIDE_SLUGS.map((slug) => ({
    url: `${siteUrl}/guides/${slug}`,
    lastModified: EVERGREEN_LAST_MODIFIED,
    changeFrequency: 'monthly',
    priority: 0.65,
  }))

  // Only list recent indexable archive dates in the sitemap so hundreds of
  // expired dated pages do not dilute crawl budget or site-wide quality.
  const puzzlePages: MetadataRoute.Sitemap = allPuzzles
    .filter((puzzle) =>
      isWithinIndexWindow(puzzle.printDate, latestStrandsDate, STRANDS_INDEX_WINDOW_DAYS)
    )
    .map((puzzle) => ({
      url: `${siteUrl}/strands-hint/${puzzle.printDate}`,
      lastModified: safeDate(puzzle.printDate),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))

  const connectionsPuzzlePages: MetadataRoute.Sitemap = allConnections
    .filter((puzzle) =>
      isWithinIndexWindow(puzzle.printDate, latestConnectionsDate, CONNECTIONS_INDEX_WINDOW_DAYS)
    )
    .map((puzzle) => ({
      url: `${siteUrl}/connections-hint/${puzzle.printDate}`,
      lastModified: safeDate(puzzle.printDate),
      changeFrequency: 'weekly',
      priority: 0.6,
    }))

  const wordlePuzzlePages: MetadataRoute.Sitemap = allWordles
    .filter((puzzle) =>
      isWithinIndexWindow(puzzle.printDate, latestWordleDate, WORDLE_INDEX_WINDOW_DAYS)
    )
    .map((puzzle) => ({
      url: `${siteUrl}/wordle-hint/${puzzle.printDate}`,
      lastModified: safeDate(puzzle.printDate),
      changeFrequency: 'weekly',
      priority: 0.6,
    }))

  // Blog pages
  const latestPostDate = posts.reduce<Date>((latest, post) => {
    const d = safeDate(post.date)
    return d > latest ? d : latest
  }, EVERGREEN_LAST_MODIFIED)

  const blogIndex: MetadataRoute.Sitemap[number] = {
    url: `${siteUrl}/blog`,
    lastModified: latestPostDate,
    changeFrequency: 'weekly',
    priority: 0.7,
  }

  const postPages: MetadataRoute.Sitemap = posts
    .filter((post) => Boolean(post.slug))
    .map((post) => {
      const normalizedSlug = post.slug.startsWith('/') ? post.slug : `/${post.slug}`
      const postPath = normalizedSlug.startsWith('/blog/')
        ? normalizedSlug
        : `/blog${normalizedSlug}`

      return {
        url: `${siteUrl}${postPath}`,
        lastModified: safeDate(post.date),
        changeFrequency: 'monthly',
        priority: 0.65,
      }
    })

  return [
    ...pages,
    ...letterGamePages,
    guidesIndex,
    ...guidePages,
    ...puzzlePages,
    ...connectionsPuzzlePages,
    ...wordlePuzzlePages,
    blogIndex,
    ...postPages,
  ]
}
