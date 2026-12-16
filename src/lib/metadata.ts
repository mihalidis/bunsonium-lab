// A page that sets its own `openGraph` replaces the root one entirely,
// so every page spreads this in to keep the shared social preview image.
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
