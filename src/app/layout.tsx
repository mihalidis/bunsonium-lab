import type { Metadata } from 'next'
import { Bebas_Neue, Syne } from 'next/font/google'
import './globals.css'
import { sharedOpenGraph } from '@/lib/metadata'

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin', 'latin-ext'],
  variable: '--font-bebas',
  display: 'swap',
})

const syne = Syne({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://bunsoniumlab.com'),
  title: 'Bunsonium Lab',
  description: "Pınar's project lab.",
  openGraph: {
    ...sharedOpenGraph,
    title: 'Bunsonium Lab — Scratch Your Own Itch',
    description: 'Projects born from real problems. AI-assisted, built fast.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${bebasNeue.variable} ${syne.variable}`}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </div>
      </body>
    </html>
  )
}
