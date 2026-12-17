import Link from 'next/link'
import PixelSprite from '@/components/PixelSprite'
import { PAL, PALETTE } from '@/app/recap-2026/data'
import { pressStart } from '@/app/recap-2026/fonts'
import styles from './RecapBanner.module.css'

/** Small pixel-art pill at the top centre of the home page that opens the 2026 recap. */
export default function RecapBanner() {
  return (
    <Link href="/recap-2026" className={`${styles.banner} ${pressStart.variable}`}>
      <PixelSprite rows={PAL} palette={PALETTE} className={styles.sprite} />
      RECAP 2026
      <span className={styles.arrow} aria-hidden="true">▶</span>
    </Link>
  )
}
