import type { Metadata } from 'next'
import AppNav from '@/components/AppNav'
import AppFooter from '@/components/AppFooter'
import MoleculeBackground from '@/components/MoleculeBackground'
import ProjectStrip from '@/components/ProjectStrip'
import RecapBanner from '@/components/RecapBanner'
import { projects } from '@/lib/projects'
import styles from './page.module.css'
import { socialPreview } from '@/lib/metadata'

const preview = socialPreview('home.jpg', 'Bunsonium Lab home page: the "Scratch Your Own Itch." headline above a strip of project cards')

export const metadata: Metadata = {
  title: 'Bunsonium Lab — Scratch Your Own Itch',
  description: 'Projects born from real problems. AI-assisted, built fast.',
  openGraph: {
    ...preview.openGraph,
    title: 'Bunsonium Lab — Scratch Your Own Itch',
    description: 'Projects born from real problems. AI-assisted, built fast.',
    type: 'website',
  },
  twitter: preview.twitter,
}

export default function HomePage() {
  return (
    <div className={styles.shell}>
      <MoleculeBackground />
      <AppNav />
      <RecapBanner />

      <main className={styles.main}>
        {/* ── Hub Header ───────────────────────── */}
        <div className={styles.hubHeader}>
          <div className={styles.hubInner}>
            <div className={styles.hubTag}>
              <span className={styles.tagDot} />
              Bunsonium Lab · Istanbul
            </div>
            <h1 className={styles.hubTitle}>
              Scratch<br />
              <span className={styles.gradientText}>Your Own Itch.</span>
            </h1>
            <p className={styles.hubSub}>
              A real problem, some AI, a weekend. That&apos;s usually enough.
            </p>
          </div>
        </div>

        {/* ── Projects ─────────────────────────── */}
        <section id="projeler" className={styles.projectsSection}>
          <ProjectStrip projects={projects} />
        </section>
      </main>

      <AppFooter />
    </div>
  )
}
