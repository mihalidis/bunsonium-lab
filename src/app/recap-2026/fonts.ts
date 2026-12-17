import { Press_Start_2P } from 'next/font/google'

// Shared by the recap page and the banner on the home page.
export const pressStart = Press_Start_2P({
  weight: '400',
  subsets: ['latin', 'latin-ext'],
  variable: '--font-press',
  display: 'swap',
})
