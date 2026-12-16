'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import styles from './AppNav.module.css'

type AppNavProps = {
  /** Use 'light' on pages whose hero has a light background. */
  theme?: 'dark' | 'light'
}

export default function AppNav({ theme = 'dark' }: AppNavProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`${styles.nav} ${theme === 'light' ? styles.light : ''} ${scrolled ? styles.scrolled : ''}`}>
      <Link href="/" className={styles.logo}>
        <span className={styles.bracket}>[</span>
        bunsonium
        <span className={styles.accent}>lab</span>
        <span className={styles.bracket}>]</span>
      </Link>

      <div className={styles.right}>
        <Link href="/#projeler" className={styles.link}>Projects</Link>
        <Link href="/about" className={styles.link}>Who am I?</Link>
        <a
          href="https://github.com/mihalidis"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          GitHub
        </a>
      </div>
    </nav>
  )
}
