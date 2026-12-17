import type { Metadata } from 'next'
import { Pixelify_Sans } from 'next/font/google'
import RecapDeck from './RecapDeck'
import { pressStart } from './fonts'
import { socialPreview } from '@/lib/metadata'

const pixelify = Pixelify_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600'],
  variable: '--font-pixelify',
  display: 'swap',
})

const preview = socialPreview('recap-2026.png', "Pınar's Quest 2026 başlangıç ekranı: gün batımında motosikletinin yanında duran pixel art karakter")

export const metadata: Metadata = {
  title: "Pınar's Quest 2026 — Bir RPG kayıt dosyası olarak yıl özeti",
  description:
    "Pixel art tarzında, bir RPG kayıt dosyası gibi kurgulanmış kişisel yıl sonu özeti. Commit'ler XP, aylar level haritası, Jira işleri görev, Claude ise ekip arkadaşı.",
  openGraph: {
    ...preview.openGraph,
    title: "Pınar's Quest 2026",
    description: '1.522 XP · 225 gün · 139 görev. Bir RPG kayıt dosyası olarak 2026.',
    type: 'website',
  },
  twitter: preview.twitter,
}

export default function Recap2026Page() {
  return <RecapDeck fontClassName={`${pressStart.variable} ${pixelify.variable}`} />
}
