// The fallback social preview, used by the root layout for any page without a screenshot of its own.
export const sharedOpenGraph = {
  siteName: 'Bunsonium Lab',
  images: [
    {
      url: '/opengraph-image',
      width: 1200,
      height: 630,
      alt: 'Bunsonium Lab — Scratch Your Own Itch',
    },
  ],
}

/**
 * A page's own social preview: a 1600×840 screenshot of the page, stored in `public/og/`.
 * Spread `openGraph` into the page's `openGraph` and pass `twitter` as is. Both are needed,
 * because the root layout's twitter image would otherwise stay in place.
 */
export function socialPreview(file: string, alt: string) {
  const image = { url: `/og/${file}`, width: 1600, height: 840, alt }
  return {
    openGraph: { siteName: sharedOpenGraph.siteName, images: [image] },
    twitter: { card: 'summary_large_image' as const, images: [image] },
  }
}
