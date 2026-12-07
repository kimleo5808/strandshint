import { siteConfig } from '@/config/site'
import { DEFAULT_LOCALE, LOCALE_NAMES, Locale } from '@/i18n/routing'
import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

type MetadataProps = {
  page?: string
  title?: string
  description?: string
  images?: string[]
  keywords?: string[]
  noIndex?: boolean
  locale: Locale
  path?: string
  canonicalUrl?: string
}

export async function constructMetadata({
  page = 'Home',
  title,
  description,
  images = [],
  keywords = [],
  noIndex = false,
  locale,
  path,
  canonicalUrl,
}: MetadataProps): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'Home' })
  const resolveAbsoluteUrl = (url: string): string => {
    if (url.startsWith('http')) return url

    return new URL(url, `${siteConfig.url}/`).toString()
  }

  const pageTitle = title || t(`title`)
  const pageDescription = description || t(`description`)

  const hasBrandSuffix = pageTitle.toLowerCase().includes(siteConfig.name.toLowerCase())
  const finalTitle =
    page === 'Home'
      ? hasBrandSuffix
        ? pageTitle
        : `${pageTitle} | ${siteConfig.name}`
      : hasBrandSuffix
        ? pageTitle
        : `${pageTitle} | ${siteConfig.name}`

  const imageUrls = images.length > 0
    ? images.map(img => ({
      url: resolveAbsoluteUrl(img),
      alt: pageTitle,
    }))
    : [{
      url: resolveAbsoluteUrl('/og.png'),
      alt: pageTitle,
    }]

  const localizedPath = `${locale === DEFAULT_LOCALE ? '' : `/${locale}`}${path || ''}`
  const pageURL = `${siteConfig.url}${localizedPath}`

  const localeKeys = Object.keys(LOCALE_NAMES)
  const alternateLanguages =
    localeKeys.length > 1
      ? localeKeys.reduce((acc, lang) => {
          const langPath = canonicalUrl
            ? `${lang === DEFAULT_LOCALE ? '' : `/${lang}`}${canonicalUrl === '/' ? '' : canonicalUrl}`
            : `${lang === DEFAULT_LOCALE ? '' : `/${lang}`}`
          acc[lang] = `${siteConfig.url}${langPath}`

          return acc
        }, {} as Record<string, string>)
      : undefined

  return {
    title: finalTitle,
    description: pageDescription,
    keywords: keywords.length > 0 ? keywords : [
      'strands hint', 'strands hints', 'strands hint today',
      'nyt strands hints', 'nyt strands hint today',
      'strands hints today', 'strands answers today',
      'nyt strands answers', 'spangram', 'strands puzzle',
    ],
    authors: siteConfig.authors,
    creator: siteConfig.creator,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: canonicalUrl ? `${siteConfig.url}${locale === DEFAULT_LOCALE ? '' : `/${locale}`}${canonicalUrl === '/' ? '' : canonicalUrl}` : undefined,
      ...(alternateLanguages ? { languages: alternateLanguages } : {}),
    },
    openGraph: {
      type: 'website',
      title: finalTitle,
      description: pageDescription,
      url: pageURL,
      siteName: siteConfig.name,
      locale: locale,
      images: imageUrls,
    },
    twitter: {
      card: 'summary_large_image',
      title: finalTitle,
      description: pageDescription,
      site: siteConfig.url,
      images: imageUrls,
      creator: siteConfig.creator,
    },
    robots: {
      index: !noIndex,
      follow: true,
      nocache: noIndex,
      googleBot: {
        index: !noIndex,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
  }
}
